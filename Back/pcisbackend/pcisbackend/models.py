# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.contrib.auth.models import User

class SystemAdmin(models.Model):
    user = models.ForeignKey('Parent', models.DO_NOTHING, db_column='user', blank=True, null=True)

    class Meta:
        db_table = 'admin'
        managed = False



class Event(models.Model):
    voting = models.ForeignKey('Voting', models.DO_NOTHING, db_column='voting', blank=True, null=True)
    fundrising = models.ForeignKey('Fundrising', models.DO_NOTHING, db_column='fundrising', blank=True, null=True)
    organizer = models.ForeignKey('Parent', models.DO_NOTHING, db_column='organizer', blank=True, null=True)
    name = models.CharField(max_length=100, blank=True, null=True)
    type = models.CharField(max_length=100, blank=True, null=True)
    description = models.CharField(max_length=500, blank=True, null=True)
    agenda = models.CharField(max_length=500, blank=True, null=True)
    date_and_time = models.DateTimeField(blank=True, null=True)
    length = models.TimeField(blank=True, null=True)
    status = models.CharField(max_length=100, blank=True, null=True)

    class Meta:
        db_table = 'event'
        managed = False


class Fundrising(models.Model):
    goal = models.IntegerField(blank=True, null=True)
    comment = models.CharField(max_length=100, blank=True, null=True)
    completion = models.IntegerField(blank=True, null=True)

    class Meta:
        db_table = 'fundrising'
        managed = False


class Parent(models.Model):
    name = models.CharField(max_length=50, blank=True, null=True)
    password = models.CharField(max_length=1000, blank=True, null=True)
    phone_number = models.CharField(max_length=50, blank=True, null=True)
    about_me = models.CharField(max_length=500, blank=True, null=True)
    class_field = models.CharField(db_column='class', max_length=10, blank=True, null=True)  # Field renamed because it was a Python reserved word.
    is_observer = models.BooleanField()

    class Meta:
        db_table = 'parent'
        managed = False

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    parent = models.ForeignKey(Parent, on_delete=models.SET_NULL, null=True, blank=True)


class ParentProfile(models.Model):
    parent = models.ForeignKey(Parent, models.DO_NOTHING, db_column='parent', blank=True, null=True)
    event = models.ForeignKey(Event, models.DO_NOTHING, db_column='event', blank=True, null=True)
    fundrising = models.ForeignKey(Fundrising, models.DO_NOTHING, db_column='fundrising', blank=True, null=True)
    voting = models.ForeignKey('Voting', models.DO_NOTHING, db_column='voting', blank=True, null=True)
    role = models.CharField(max_length=100, blank=True, null=True)
    is_organizer = models.BooleanField(blank=True, null=True)
    fundrising_part = models.FloatField(blank=True, null=True)
    vote = models.BooleanField(blank=True, null=True)

    class Meta:
        db_table = 'parent_profile'
        managed = False

class Schedule(models.Model):
    event = models.ForeignKey(Event, models.DO_NOTHING, db_column='event', blank=True, null=True)
    date = models.DateField(blank=True, null=True)
    class_field = models.CharField(db_column='class', max_length=10, blank=True, null=True)  # Field renamed because it was a Python reserved word.

    class Meta:
        db_table = 'schedule'
        managed = False


class Voting(models.Model):
    is_unanimous = models.BooleanField(blank=True, null=True)
    comment = models.CharField(max_length=100, blank=True, null=True)
    result = models.BooleanField(blank=True, null=True)

    class Meta:
        db_table = 'voting'
        managed = False
