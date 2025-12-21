#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'HMS.settings')
django.setup()

from django.contrib.auth.models import Group
from onboard.models import User

# Get or create the Landlord group
landlord_group, created = Group.objects.get_or_create(name='Landlord')
print(f"Landlord group: {'created' if created else 'already exists'}")

# Find all superadmin users and add them to Landlord group
superadmins = User.objects.filter(role='SuperAdmin')
print(f"\nFound {superadmins.count()} SuperAdmin user(s):")

for user in superadmins:
    user.groups.add(landlord_group)
    print(f"  ✓ Added '{user.email}' to Landlord group")

print("\n✅ Done! SuperAdmin users can now create hostels.")
