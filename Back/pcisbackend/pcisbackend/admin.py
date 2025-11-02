from django.contrib import admin
from .models import Fundrising, Parent, UserProfile

@admin.register(Fundrising)
class FundrisingAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Fundrising._meta.fields]

@admin.register(Parent)
class ParentAdmin(admin.ModelAdmin):
    list_display = [field.name for field in Parent._meta.fields]

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = [field.name for field in UserProfile._meta.fields]