from django.shortcuts import get_object_or_404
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


class TenantDamageReportCreationView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated, IsStudentUser]
    serializer_class = DamageReportCreateSerializer

    def perform_create(self, serializer):
        report = serializer.save()

        # Reused existing notification infrastructure
        send_notification(
            recipient=report.landlordID,
            notification_type="damage_report_created",
            title="New Damage Report Submitted",
            message=f"{report.tenantID.name or report.tenantID.email} submitted a new damage report: {report.description[:50]}...",
            send_email=False,
        )

class TenantDamageReportListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated, IsStudentUser]
    serializer_class = DamageReportListSerializer

    def get_queryset(self):
        qs = DamageReport.objects.filter(tenantID=self.request.user, is_deleted=False).select_related("tenantID", "landlordID")
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs
    
class LandlordDamageReportListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]
    serializer_class = DamageReportListSerializer

    def get_queryset(self):
        qs = DamageReport.objects.filter(
            landlordID=self.request.user, is_deleted=False
        ).select_related("tenantID", "landlordID")
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs
    
class LandlordAddNoteView(APIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]
    serializer_class = LandlordNoteSerializer

    def patch(self, request, pk):
        report = get_object_or_404(
            DamageReport, pk=pk, landlordID=request.user, is_deleted=False
        )
        serializer = LandlordNoteSerializer(report, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        send_notification(
            recipient=report.tenantID,
            notification_type="damage_report_updated",
            title="Update on Your Damage Report",
            message="Your landlord has added a note to your damage report. Please check the details.",
            send_email=False,
        )
        return Response(DamageReportListSerializer(report).data, status=status.HTTP_200_OK)
    
class LandlordStartFixView(APIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]

    def patch(self, request, pk):
        report = get_object_or_404(
            DamageReport, pk=pk, landlordID=request.user, is_deleted=False
        )
        if report.status != DamageReport.Status.PENDING:
            return Response({"detail": "Only pending reports can be started."}, status=status.HTTP_400_BAD_REQUEST)
        report.start_fix()
        return Response(DamageReportListSerializer(report).data, status=status.HTTP_200_OK)

class LandlordResolveView(APIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]

    def patch(self, request, pk):
        report = get_object_or_404(
            DamageReport, pk=pk, landlordID=request.user, is_deleted=False
        )
        if report.status != DamageReport.Status.IN_PROGRESS:
            return Response(
                {"detail": "Only reports that are in progress can be resolved."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        report.resolve()
        return Response(DamageReportListSerializer(report).data, status=status.HTTP_200_OK)
    
class LandlordDeleteResolvedReportView(APIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]

    def delete(self, request, pk):
        report = get_object_or_404(
            DamageReport, pk=pk, landlordID=request.user, is_deleted=False
        )
        if report.status != DamageReport.Status.RESOLVED:
            return Response(
                {"detail": "Only resolved reports can be deleted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        report.soft_delete(by_user=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)
