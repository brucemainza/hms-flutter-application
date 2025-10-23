from django.test import TestCase
from django.core.exceptions import ValidationError
from ..models import User, HostelBlock, Room, Bedspace

class BedspaceModelTests(TestCase):
    def setUp(self):
        self.manager = User.objects.create_user(
            email='manager@example.com', password='managerpass', name='Manager',role='SuperAdmin'
        )
        self.block = HostelBlock.objects.create(
            name='Test Block', location='Test Location', room_count=2, gender_policy='co', manager=self.manager
        )

    def test_first_occupant_sets_room_gender_and_prevents_opposite(self):
        room = Room.objects.create(block=self.block, room_number='101', capacity=4, price_per_month=500.00)
        b1 = Bedspace.objects.create(room=room, bed_number='1')
        b2 = Bedspace.objects.create(room=room, bed_number='2')

        male = User.objects.create_user(
            email='male@example.com', password='male123', name='Male User', gender='male', role='student'
        )
        b1.occupant = male
        b1.save()

        room.refresh_assigned_gender()
        self.assertEqual(room.assigned_gender, 'male')

        female = User.objects.create_user(
            email='female@example.com', password='female123', name='Female User', gender='female', role='student'
        )
        b2.occupant = female
        with self.assertRaises(ValidationError) as context:
            b2.save()

    def test_capacity_enforced(self):
        room = Room.objects.create(block=self.block, room_number='102', capacity=1, price_per_month=400.00)
        b1 = Bedspace.objects.create(room=room, bed_number='1')
        b2 = Bedspace.objects.create(room=room, bed_number='2')

        user1 = User.objects.create_user(
            email='user1@example.com', password='user1pass', name='User One', gender='male', role='student'
        )
        user2 = User.objects.create_user(
            email='user2@example.com', password='user2pass', name='User Two', gender='male', role='student'
        )

        b1.occupant = user1
        b1.save()
        room.refresh_assigned_gender()
        self.assertEqual(room.assigned_gender, 'male')

        b2.occupant = user2
        with self.assertRaises(ValidationError) as context:
            b2.save()

    def test_freeing_updates_assigned_gender(self):
        room = Room.objects.create(block=self.block, room_number='103', capacity=2, price_per_month=600.00)
        b1 = Bedspace.objects.create(room=room, bed_number='1')
        male = User.objects.create_user(
            email='male@example.com', password='male123', name='Male User', gender='male', role='student'
        )

        b1.occupant = male
        b1.save()
        room.refresh_assigned_gender()
        self.assertEqual(room.assigned_gender, 'male')

        b1.occupant = None
        b1.save()
        room.refresh_assigned_gender()
        self.assertIsNone(room.assigned_gender)