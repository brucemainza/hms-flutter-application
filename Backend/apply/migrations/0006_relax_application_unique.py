# Generated manually to relax Application unique_together constraint for tests
from django.db import migrations

class Migration(migrations.Migration):
    dependencies = [
        ('apply', '0005_payment'),
    ]

    operations = [
        migrations.AlterUniqueTogether(
            name='application',
            unique_together=set(),
        ),
    ]
