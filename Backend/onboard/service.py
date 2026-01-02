# =============================================================================
# MVP NOTE: Room & Bedspace models are commented out in models.py
# This service is disabled for MVP - simple bedspace tracking at block level instead
# Re-enable when Room/Bedspace models are uncommented
# =============================================================================

# from django.db import transaction
# from django.core.exceptions import ValidationError
# from .models import Bedspace, Room

# def assign_bedspace_to_user(bedspace_id, user):
#     """
#     Automatically assign `user` to bedspace with id `bedspace_id`.
#     Raises ValidationError on business-rule failure.
#     Returns the assigned Bedspace instance on success.
#     """
#
#     with transaction.atomic():
#         try:
#             bed = Bedspace.objects.select_for_update().select_for_update('room__block').get(id=bedspace_id)
#         except Bedspace.DoesNotExist:
#             raise ValidationError("Bedspace does not exist.")
#
#         if bed.occupant is not None:
#             raise ValidationError("Bedspace is already occupied.")
#
#         room = Room.objects.select_for_update().get(pk=bed.room.pk)
#
#         # capacity check
#         occupied_count = room.bedspaces.filter(occupant__isnull=False).count()
#         if occupied_count >= room.capacity:
#             raise ValidationError({'room': 'Room is already at full capacity.'})
#         
#         # require user gender
#         if not getattr(user, 'gender', None):
#             raise ValidationError({'gender': 'User must set gender before assignment.'})
#         
#         user_gender = user.gender
#         block_policy = room.block.gender_policy
#
#         # block policy checks
#         if block_policy in ('male', 'female') and user_gender != block_policy:
#             raise ValidationError({'gender': f"Hostel block is {block_policy}-only."})
#         
#         if block_policy == 'co' and room.assigned_gender and room.assigned_gender != user_gender:
#             raise ValidationError({'gender': 'This room is assigned to another gender'})
#         
#         # assign occupant and persist
#         bed.occupant = user
#         bed.save()
#
#         #refresh and persist room state
#         room.refresh_assigned_gender()
#         room.is_occupied = room.bedspaces.filter(occupant__isnull=False).exists()
#         room.save(update_fields=['is_occupied', 'assigned_gender'])