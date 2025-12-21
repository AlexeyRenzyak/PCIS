from django.contrib import admin
from .models import Fundrising, Parent, UserProfile, ParentProfile, Event, Voting, Schedule, SystemAdmin

@admin.register(Fundrising)
class FundrisingAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Fundrising._meta.fields]

@admin.register(Parent)
class ParentAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Parent._meta.fields]

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = [field.name for field in UserProfile._meta.fields]

@admin.register(ParentProfile)
class ParentProfileAdmin(admin.ModelAdmin):
    list_display = [field.name for field in ParentProfile._meta.fields]

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Event._meta.fields]

@admin.register(SystemAdmin)
class SystemAdminAdmin(admin.ModelAdmin):
    list_display = [field.name for field in SystemAdmin._meta.fields]

@admin.register(Voting)
class VotingAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Voting._meta.fields]

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Schedule._meta.fields]