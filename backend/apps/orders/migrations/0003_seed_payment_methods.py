from django.db import migrations


def seed_payment_methods(apps, schema_editor):
    PaymentMethod = apps.get_model('orders', 'PaymentMethod')
    default_methods = [
        {
            'code': 'bkash',
            'name_bn': 'বিকাশ (bKash)',
            'recipient_number': '',
            'instructions_bn': '১. আপনার বিকাশ অ্যাপে প্রবেশ করে Send Money নির্বাচন করুন।\n২. উপরের প্রাপকের নম্বরে সঠিক পরিমাণ টাকা পাঠান।\n৩. লেনদেন সফল হওয়ার পর প্রাপ্ত TrxID (ট্রানজ্যাকশন আইডি) সংগ্রহ করুন।',
            'is_active': True,
            'sort_order': 1,
        },
        {
            'code': 'nagad',
            'name_bn': 'নগদ (Nagad)',
            'recipient_number': '',
            'instructions_bn': '১. নগদ অ্যাপে প্রবেশ করে Send Money অপশনে যান।\n২. প্রাপকের নম্বরে নির্ধারিত অবদানের টাকা পাঠান।\n৩. সফল লেনদেনের ট্রানজ্যাকশন আইডি সংগ্রহ করে নিচের ফর্মে জমা দিন।',
            'is_active': True,
            'sort_order': 2,
        },
        {
            'code': 'rocket',
            'name_bn': 'রকেট (Rocket)',
            'recipient_number': '',
            'instructions_bn': '১. রকেট অ্যাপ অথবা *322# ডায়াল করে Send Money নির্বাচন করুন।\n২. প্রাপকের নম্বরে অবদানের টাকা পাঠিয়ে লেনদেন সম্পন্ন করুন।\n৩. এসএমএস বা অ্যাপ থেকে প্রাপ্ত ট্রানজ্যাকশন আইডিটি নিচে জমা দিন।',
            'is_active': True,
            'sort_order': 3,
        },
    ]

    for item in default_methods:
        PaymentMethod.objects.update_or_create(
            code=item['code'],
            defaults=item
        )


def reverse_seed(apps, schema_editor):
    PaymentMethod = apps.get_model('orders', 'PaymentMethod')
    PaymentMethod.objects.filter(code__in=['bkash', 'nagad', 'rocket']).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0002_paymentmethod_contribution_donationrecord_and_more'),
    ]

    operations = [
        migrations.RunPython(seed_payment_methods, reverse_seed),
    ]
