from django.db import migrations

def create_groups(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    group_names = ['Student', 'Staff', 'Landlord', 'SuperAdmin', 'Admin']
    for name in group_names:
        Group.objects.get_or_create(name=name)

def remove_groups(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    group_names = ['Student', 'Staff', 'Landlord', 'SuperAdmin', 'Admin']
    for name in group_names:
        group = Group.objects.filter(name=name)
        if group.exists():
            group.delete()

class Migration(migrations.Migration):

    dependencies = [
        ('onboard', '0005_hostelblock_gender_policy_room_assigned_gender_and_more'),
    ]

    operations = [
        migrations.RunPython(create_groups, reverse_code=remove_groups),
    ]