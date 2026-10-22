from django.db import migrations


def configure_recipient_numbers(apps, schema_editor):
    PaymentMethod = apps.get_model('orders', 'PaymentMethod')
    
    methods = [
        {
            'code': 'bkash',
            'name_bn': 'বিকাশ (bKash)',
            'recipient_number': '01783532285',
            'instructions_bn': (
                "১. bKash অ্যাপ খুলুন।\n"
                "২. Send Money নির্বাচন করুন।\n"
                "৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n"
                "৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।"
            ),
            'is_active': True,
            'sort_order': 1,
        },
        {
            'code': 'nagad',
            'name_bn': 'নগদ (Nagad)',
            'recipient_number': '01783532285',
            'instructions_bn': (
                "১. Nagad অ্যাপ খুলুন।\n"
                "২. Send Money নির্বাচন করুন।\n"
                "৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n"
                "৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।"
            ),
            'is_active': True,
            'sort_order': 2,
        },
        {
            'code': 'rocket',
            'name_bn': 'রকেট (Rocket)',
            'recipient_number': '01783532285',
            'instructions_bn': (
                "১. Rocket অ্যাপ খুলুন।\n"
                "২. Send Money নির্বাচন করুন।\n"
                "৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n"
                "৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।"
            ),
            'is_active': True,
            'sort_order': 3,
        },
    ]

    for item in methods:
        PaymentMethod.objects.update_or_create(
            code=item['code'],
            defaults=item
        )


def reverse_configure(apps, schema_editor):
    PaymentMethod = apps.get_model('orders', 'PaymentMethod')
    PaymentMethod.objects.filter(code__in=['bkash', 'nagad', 'rocket']).update(
        recipient_number=''
    )


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0004_contribution_donor_note_simulatedorder_pseudonym_and_more'),
    ]

    operations = [
        migrations.RunPython(configure_recipient_numbers, reverse_configure),
    ]
