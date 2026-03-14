from django.shortcuts import get_list_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from onboard.permissions import IsLandlordUser, IsStudentUser
from reports.models import DamageReport
from reports.API.serializers import (
    DamageReportCreateSerializer,
    DamageReportListSerializer,
    LandlordNoteSerializer,
)
from apply.services.notification import send_notification


