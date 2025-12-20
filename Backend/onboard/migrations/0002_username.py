from django.db import migrations, models

def populate_student_usernames(apps, schema_editor):
    User = apps.get_model('onboard', 'User')
    qs = User.objects.filter(role='student').order_by('id')
    for u in qs:
        cur = (u.username or '').strip()
        if cur:
            base = cur
        else:
            base = (u.email.split('@')[0] if u.email else f'student{u.id}')
        candidate = base
        suffix = 1
        while User.objects.exclude(pk=u.pk).filter(username=candidate).exists():
            candidate = f"{base}{suffix}"
            suffix += 1
        if candidate != cur:
            u.username = candidate
            u.save(update_fields=['username'])

class Migration(migrations.Migration):

    dependencies = [
        ('onboard', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(populate_student_usernames),
    ]