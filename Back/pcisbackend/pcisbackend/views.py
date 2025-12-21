from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import RegisterSerializer, ScheduleWeekSerializer, EventDetailSerializer
from django.contrib.auth.models import User
from .models import UserProfile, Schedule, Event, ParentProfile, Parent, SystemAdmin, Voting
from datetime import datetime
import re
from django.db import transaction
from .models import Voting, Fundrising

class EventFundrisingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.select_related('fundrising').filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if not ev.fundrising_id:
            return Response({"detail": "Fundrising not enabled for this event"}, status=status.HTTP_400_BAD_REQUEST)

        f = ev.fundrising

        qs = ParentProfile.objects.select_related('parent').filter(fundrising_id=f.id)

        backers = []
        for pp in qs:
            amt = pp.fundrising_part
            if amt is None:
                continue
            try:
                amt_num = float(amt)
            except:
                continue
            if amt_num <= 0:
                continue
            backers.append({
                "parent_id": pp.parent_id,
                "name": pp.parent.name,
                "amount": amt_num
            })

        backers.sort(key=lambda x: x["amount"], reverse=True)
        backers = backers[:20]

        my_pp = ParentProfile.objects.filter(fundrising_id=f.id, parent_id=up.parent.id).first()
        my_amount = 0.0
        if my_pp and my_pp.fundrising_part is not None:
            try:
                my_amount = float(my_pp.fundrising_part)
            except:
                my_amount = 0.0

        goal = int(f.goal) if f.goal is not None else 0
        completion = int(f.completion) if f.completion is not None else 0

        return Response({
            "fundrising_id": f.id,
            "description": f.comment or "",
            "goal": goal,
            "completion": completion,
            "remaining": max(0, goal - completion),
            "backers": backers,
            "my_amount": my_amount
        })

class FundrisingParticipateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.select_related('fundrising').filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if not ev.fundrising_id:
            return Response({"detail": "Fundrising not enabled for this event"}, status=status.HTTP_400_BAD_REQUEST)

        amount_kzt = request.data.get("amount_kzt", None)
        try:
            amount_kzt = int(str(amount_kzt).strip())
        except:
            return Response({"detail": "Invalid amount"}, status=status.HTTP_400_BAD_REQUEST)

        if amount_kzt <= 0:
            return Response({"detail": "Amount must be > 0"}, status=status.HTTP_400_BAD_REQUEST)
        if amount_kzt > 10_000_000:
            return Response({"detail": "Amount too large"}, status=status.HTTP_400_BAD_REQUEST)

        f = ev.fundrising

        pp = ParentProfile.objects.filter(fundrising_id=f.id, parent_id=up.parent.id).first()
        if not pp:
            pp = ParentProfile(parent=up.parent, event=ev, fundrising=f)

        current = 0.0
        if pp.fundrising_part is not None:
            try:
                current = float(pp.fundrising_part)
            except:
                current = 0.0

        pp.fundrising_part = current + float(amount_kzt)
        pp.save()

        cur_completion = 0
        if f.completion is not None:
            try:
                cur_completion = int(f.completion)
            except:
                cur_completion = 0

        f.completion = cur_completion + amount_kzt
        f.save()

        return Response({
            "detail": "ok",
            "added": amount_kzt,
            "my_amount": pp.fundrising_part,
            "completion": f.completion
        })



class EventVotingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.select_related('voting').filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if not ev.voting_id:
            return Response({"detail": "Voting not enabled for this event"}, status=status.HTTP_400_BAD_REQUEST)

        v = ev.voting

        qs = ParentProfile.objects.select_related('parent').filter(voting_id=v.id)

        yes = []
        no = []
        total_cast = 0
        yes_count = 0
        no_count = 0

        for pp in qs:
            if pp.vote is True:
                yes.append({"parent_id": pp.parent_id, "name": pp.parent.name})
                yes_count += 1
                total_cast += 1
            elif pp.vote is False:
                no.append({"parent_id": pp.parent_id, "name": pp.parent.name})
                no_count += 1
                total_cast += 1

        yes_pct = 0
        no_pct = 0
        if total_cast > 0:
            yes_pct = int(round((yes_count * 100.0) / total_cast))
            no_pct = 100 - yes_pct

        result = None
        rule = "majority"
        if v.is_unanimous:
            rule = "unanimous"
            if total_cast > 0 and no_count == 0:
                result = True
            else:
                result = False
        else:
            if total_cast == 0:
                result = None
            else:
                result = True if yes_count > no_count else False

        if result is not None:
            v.result = result
            v.save()

        my_pp = ParentProfile.objects.filter(voting_id=v.id, parent_id=up.parent.id).first()
        my_vote = None
        if my_pp:
            my_vote = my_pp.vote

        return Response({
            "voting_id": v.id,
            "description": v.comment or "",
            "is_unanimous": bool(v.is_unanimous),

            "yes": yes,
            "no": no,

            "yes_count": yes_count,
            "no_count": no_count,
            "total_cast": total_cast,

            "yes_pct": yes_pct,
            "no_pct": no_pct,

            "rule": rule,
            "result": result,
            "my_vote": my_vote
        })


class EventVoteSubmitView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.select_related('voting').filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if not ev.voting_id:
            return Response({"detail": "Voting not enabled for this event"}, status=status.HTTP_400_BAD_REQUEST)

        vote_val = request.data.get("vote", None)
        if vote_val is None:
            return Response({"detail": "vote required"}, status=status.HTTP_400_BAD_REQUEST)

        vote_bool = True if vote_val is True or vote_val == "true" or vote_val == 1 or vote_val == "1" else False

        v = ev.voting

        pp = ParentProfile.objects.filter(voting_id=v.id, parent_id=up.parent.id).first()
        if not pp:
            pp = ParentProfile(parent=up.parent, event=ev, voting=v)

        pp.vote = vote_bool
        pp.save()

        return Response({"detail": "vote saved"})



class EventDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.select_related('voting', 'fundrising').filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if ev.organizer_id != up.parent.id:
            return Response({"detail": "You can delete only your events"}, status=status.HTTP_403_FORBIDDEN)

        voting_id = ev.voting_id
        fundrising_id = ev.fundrising_id

        ParentProfile.objects.filter(event=ev).delete()
        Schedule.objects.filter(event=ev).delete()

        if voting_id or fundrising_id:
            ev.voting = None
            ev.fundrising = None
            ev.save()

        if voting_id:
            Voting.objects.filter(id=voting_id).delete()

        if fundrising_id:
            Fundrising.objects.filter(id=fundrising_id).delete()

        ev.delete()

        return Response({"detail": "deleted"})


def parse_client_datetime(s):
    if not s:
        return None
    s = s.strip()
    try:
        if 'T' in s:
            return datetime.strptime(s, "%Y-%m-%dT%H:%M")
        return datetime.strptime(s, "%Y-%m-%d %H:%M")
    except:
        return None

def parse_client_length(s):
    if not s:
        return None
    s = s.strip()
    if re.match(r"^\d{1,2}:\d{2}$", s):
        h, m = s.split(":")
        return f"{int(h):02d}:{int(m):02d}:00"
    if re.match(r"^\d{1,2}:\d{2}:\d{2}$", s):
        h, m, sec = s.split(":")
        return f"{int(h):02d}:{int(m):02d}:{int(sec):02d}"
    return "INVALID"

class EventCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        if up.parent.is_observer:
            return Response({"detail": "Observers cannot create events"}, status=status.HTTP_403_FORBIDDEN)

        data = request.data

        dt = parse_client_datetime(data.get("date_and_time"))
        if not dt:
            return Response({"detail": "Invalid date_and_time"}, status=status.HTTP_400_BAD_REQUEST)

        length = parse_client_length(data.get("length"))
        if length == "INVALID":
            return Response({"detail": "Invalid length. Use HH:MM"}, status=status.HTTP_400_BAD_REQUEST)
        data = request.data

        voting_enabled = bool(data.get("voting_enabled"))
        fundrising_enabled = bool(data.get("fundrising_enabled"))

        voting_obj = None
        fundrising_obj = None

        if voting_enabled:
            voting_obj = Voting.objects.create(
                is_unanimous=bool(data.get("voting_is_unanimous")),
                comment=data.get("voting_comment")
            )

        if fundrising_enabled:
            goal = data.get("fundrising_goal")
            if goal is not None and str(goal).strip() != "":
                try:
                    goal = int(goal)
                except:
                    return Response({"detail": "Invalid fundrising_goal"}, status=status.HTTP_400_BAD_REQUEST)
            else:
                goal = None

            fundrising_obj = Fundrising.objects.create(
                goal=goal,
                comment=data.get("fundrising_comment"),
                completion=0
            )

        ev = Event.objects.create(
            voting=voting_obj,
            fundrising=fundrising_obj,
            organizer=up.parent,
            name=data.get("name"),
            type=data.get("type"),
            description=data.get("description"),
            agenda=data.get("agenda"),
            date_and_time=dt,
            length=length if length else None,
            status=data.get("status")
        )
        Schedule.objects.create(
            event=ev,
            date=dt.date(),
            class_field=up.parent.class_field
        )


        return Response({"id": ev.id}, status=status.HTTP_201_CREATED)

class EventUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if ev.organizer_id != up.parent.id:
            return Response({"detail": "You can edit only your events"}, status=status.HTTP_403_FORBIDDEN)

        data = request.data

        if "name" in data: ev.name = data.get("name")
        if "type" in data: ev.type = data.get("type")
        if "description" in data: ev.description = data.get("description")
        if "agenda" in data: ev.agenda = data.get("agenda")
        if "status" in data: ev.status = data.get("status")

        if "date_and_time" in data:
            dt = parse_client_datetime(data.get("date_and_time"))
            if not dt:
                return Response({"detail": "Invalid date_and_time"}, status=status.HTTP_400_BAD_REQUEST)
            ev.date_and_time = dt

        if "length" in data:
            length = parse_client_length(data.get("length"))
            if length == "INVALID":
                return Response({"detail": "Invalid length. Use HH:MM"}, status=status.HTTP_400_BAD_REQUEST)
            ev.length = length if length else None

        if "voting_enabled" in data:
            voting_enabled = bool(data.get("voting_enabled"))

            if voting_enabled:
                if not ev.voting_id:
                    ev.voting = Voting.objects.create(
                        is_unanimous=bool(data.get("voting_is_unanimous")),
                        comment=data.get("voting_comment")
                    )
                else:
                    v = ev.voting
                    if "voting_is_unanimous" in data:
                        v.is_unanimous = bool(data.get("voting_is_unanimous"))
                    if "voting_comment" in data:
                        v.comment = data.get("voting_comment")
                    v.save()
            else:
                ev.voting = None

            if "fundrising_enabled" in data:
                fundrising_enabled = bool(data.get("fundrising_enabled"))

                if fundrising_enabled:
                    if not ev.fundrising_id:
                        goal = data.get("fundrising_goal")
                        if goal is not None and str(goal).strip() != "":
                            try:
                                goal = int(goal)
                            except:
                                return Response({"detail": "Invalid fundrising_goal"}, status=status.HTTP_400_BAD_REQUEST)
                        else:
                            goal = None

                        ev.fundrising = Fundrising.objects.create(
                            goal=goal,
                            comment=data.get("fundrising_comment"),
                            completion=0
                        )
                    else:
                        f = ev.fundrising
                        if "fundrising_goal" in data:
                            goal = data.get("fundrising_goal")
                            if goal is not None and str(goal).strip() != "":
                                try:
                                    goal = int(goal)
                                except:
                                    return Response({"detail": "Invalid fundrising_goal"}, status=status.HTTP_400_BAD_REQUEST)
                            else:
                                goal = None
                            f.goal = goal
                        if "fundrising_comment" in data:
                            f.comment = data.get("fundrising_comment")
                        f.save()
                else:
                    ev.fundrising = None


        ev.save()
        if ev.date_and_time:
            Schedule.objects.filter(event=ev).update(date=ev.date_and_time.date())
        return Response({"detail": "updated"})

class ParentSearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        q = request.query_params.get("q", "")
        q = q.strip()
        if not q:
            return Response({"parents": []})

        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        cls = up.parent.class_field
        qs = Parent.objects.filter(class_field=cls, name__icontains=q).order_by("name")[:20]

        out = []
        for p in qs:
            out.append({"id": p.id, "name": p.name})
        return Response({"parents": out})


class EventParticipantAddOrUpdateRoleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if ev.organizer_id != up.parent.id:
            return Response({"detail": "Only organizer can manage participants"}, status=status.HTTP_403_FORBIDDEN)

        parent_id = request.data.get("parent_id")
        role = request.data.get("role", "").strip()

        if not parent_id or not role:
            return Response({"detail": "parent_id and role are required"}, status=status.HTTP_400_BAD_REQUEST)

        p = Parent.objects.filter(id=parent_id).first()
        if not p:
            return Response({"detail": "Parent not found"}, status=status.HTTP_404_NOT_FOUND)

        if p.class_field != up.parent.class_field:
            return Response({"detail": "Parent must be from your class"}, status=status.HTTP_400_BAD_REQUEST)

        pp = ParentProfile.objects.filter(parent=p, event=ev).first()
        if not pp:
            pp = ParentProfile(parent=p, event=ev)

        pp.role = role
        pp.is_organizer = False
        pp.save()

        return Response({"detail": "role set"})


class EventParticipantRemoveRoleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        ev = Event.objects.filter(id=event_id).first()
        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if ev.organizer_id != up.parent.id:
            return Response({"detail": "Only organizer can manage participants"}, status=status.HTTP_403_FORBIDDEN)

        parent_id = request.data.get("parent_id")
        if not parent_id:
            return Response({"detail": "parent_id required"}, status=status.HTTP_400_BAD_REQUEST)

        pp = ParentProfile.objects.filter(parent_id=parent_id, event=ev).first()
        if not pp:
            return Response({"detail": "Not found"}, status=status.HTTP_404_NOT_FOUND)

        pp.role = None
        pp.is_organizer = False
        pp.save()

        return Response({"detail": "role removed"})


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        profile = UserProfile.objects.filter(user=user).select_related('parent').first()
        is_admin = False
        if profile and profile.parent:
            is_admin = SystemAdmin.objects.filter(user=profile.parent).exists()

        if profile and profile.parent:
            return Response({
                "username": user.username,
                "phone_number": profile.parent.phone_number,
                "class": profile.parent.class_field,
                "about_me": profile.parent.about_me,
                "is_observer": profile.parent.is_observer,
                "is_admin": is_admin
            })
        return Response({"username": user.username, "detail": "No parent linked"})

    def patch(self, request):
        user = request.user
        profile = UserProfile.objects.filter(user=user).select_related('parent').first()

        if not profile or not profile.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        parent = profile.parent
        data = request.data

        if 'phone_number' in data:
            parent.phone_number = data.get('phone_number')

        if 'class' in data:
            parent.class_field = data.get('class')

        if 'about_me' in data:
            parent.about_me = data.get('about_me')

        parent.save()

        return Response({
            "username": user.username,
            "phone_number": parent.phone_number,
            "class": parent.class_field,
            "about_me": parent.about_me
        })


class ScheduleWeekView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ScheduleWeekSerializer

    def get_queryset(self):
        profile = UserProfile.objects.select_related('parent').get(user=self.request.user)
        class_field = profile.parent.class_field

        start = self.request.query_params.get('start')
        end = self.request.query_params.get('end')

        qs = Schedule.objects.select_related('event').filter(class_field=class_field)

        if start and end:
            qs = qs.filter(date__gte=start, date__lte=end)


        qs = qs.order_by('date', 'event__date_and_time')
        return qs

class EventView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        ev = Event.objects.select_related('organizer', 'voting', 'fundrising').filter(id=event_id).first()

        if not ev:
            return Response({"detail": "Event not found"}, status=status.HTTP_404_NOT_FOUND)


        up = UserProfile.objects.select_related('parent').filter(user=request.user).first()
        if not up or not up.parent:
            return Response({"detail": "No parent linked"}, status=status.HTTP_400_BAD_REQUEST)

        pp = ParentProfile.objects.filter(parent=up.parent, event=ev).first()

        event_data = EventDetailSerializer(ev).data
        is_creator = (ev.organizer_id == up.parent.id)

        participation = None
        if pp:
            participation = {
                "role": pp.role,
                "is_organizer": pp.is_organizer,
                "fundrising_part": pp.fundrising_part,
                "vote": pp.vote
            }

        return Response({
            "event": event_data,
            "participation": participation,
            "is_creator": is_creator
        })


class EventParticipantsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id):
        qs = ParentProfile.objects.select_related('parent').filter(event_id=event_id)
        qs = qs.exclude(role__isnull=True).exclude(role__exact="")

        participants = []
        for pp in qs:
            parent_name = pp.parent.name if pp.parent and pp.parent.name else ""
            parent_class = getattr(pp.parent, "class_field", "")
            participants.append({
                "parent_id": pp.parent.id,
                "name": parent_name,
                "class": parent_class,
                "role": pp.role
            })

        return Response({"participants": participants})