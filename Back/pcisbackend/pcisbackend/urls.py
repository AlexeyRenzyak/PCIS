"""
URL configuration for pcisbackend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import EventFundrisingView, FundrisingParticipateView, EventVotingView, EventVoteSubmitView, RegisterView, ProfileView, ScheduleWeekView, EventView, EventParticipantsView, EventCreateView, EventUpdateView, ParentSearchView, EventParticipantAddOrUpdateRoleView, EventParticipantRemoveRoleView, EventDeleteView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profileinfo/', ProfileView.as_view(), name='profile'),
    path('schedule/week/', ScheduleWeekView.as_view()),
    path('event/<int:event_id>/', EventView.as_view()),
    path('event/<int:event_id>/participants/', EventParticipantsView.as_view()),
    path('event/', EventCreateView.as_view()),
    path('event/<int:event_id>/edit/', EventUpdateView.as_view()),
    path('parents/search/', ParentSearchView.as_view()),
    path('event/<int:event_id>/participants/set-role/', EventParticipantAddOrUpdateRoleView.as_view()),
    path('event/<int:event_id>/participants/remove-role/', EventParticipantRemoveRoleView.as_view()),
    path('event/<int:event_id>/delete/', EventDeleteView.as_view()),
    path('event/<int:event_id>/voting/', EventVotingView.as_view()),
    path('event/<int:event_id>/voting/vote/', EventVoteSubmitView.as_view()),
    path('event/<int:event_id>/fundrising/', EventFundrisingView.as_view()),
    path('event/<int:event_id>/fundrising/participate/', FundrisingParticipateView.as_view()),



]
