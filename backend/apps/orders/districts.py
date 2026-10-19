"""
Bangladesh 64 Districts Structured Registry
Provides standardized Bengali names, English slugs, and division mappings.
"""

BANGLADESH_DIVISIONS = [
    'ঢাকা',
    'চট্টগ্রাম',
    'রাজশাহী',
    'খুলনা',
    'বরিশাল',
    'সিলেট',
    'রংপুর',
    'ময়মনসিংহ',
]

BANGLADESH_DISTRICTS = [
    # ঢাকা বিভাগ (১৩টি)
    {"name_bn": "ঢাকা", "name_en": "Dhaka", "division": "ঢাকা"},
    {"name_bn": "গাজীপুর", "name_en": "Gazipur", "division": "ঢাকা"},
    {"name_bn": "নারায়ণগঞ্জ", "name_en": "Narayanganj", "division": "ঢাকা"},
    {"name_bn": "মানিকগঞ্জ", "name_en": "Manikganj", "division": "ঢাকা"},
    {"name_bn": "মুন্সীগঞ্জ", "name_en": "Munshiganj", "division": "ঢাকা"},
    {"name_bn": "নরসিংদী", "name_en": "Narsingdi", "division": "ঢাকা"},
    {"name_bn": "টাঙ্গাইল", "name_en": "Tangail", "division": "ঢাকা"},
    {"name_bn": "কিশোরগঞ্জ", "name_en": "Kishoreganj", "division": "ঢাকা"},
    {"name_bn": "ফরিদপুর", "name_en": "Faridpur", "division": "ঢাকা"},
    {"name_bn": "গোপালগঞ্জ", "name_en": "Gopalganj", "division": "ঢাকা"},
    {"name_bn": "মাদারীপুর", "name_en": "Madaripur", "division": "ঢাকা"},
    {"name_bn": "রাজবাড়ী", "name_en": "Rajbari", "division": "ঢাকা"},
    {"name_bn": "শরীয়তপুর", "name_en": "Shariatpur", "division": "ঢাকা"},

    # চট্টগ্রাম বিভাগ (১১টি)
    {"name_bn": "চট্টগ্রাম", "name_en": "Chattogram", "division": "চট্টগ্রাম"},
    {"name_bn": "কক্সবাজার", "name_en": "Cox's Bazar", "division": "চট্টগ্রাম"},
    {"name_bn": "কুমিল্লা", "name_en": "Cumilla", "division": "চট্টগ্রাম"},
    {"name_bn": "ফেনী", "name_en": "Feni", "division": "চট্টগ্রাম"},
    {"name_bn": "ব্রাহ্মণবাড়িয়া", "name_en": "Brahmanbaria", "division": "চট্টগ্রাম"},
    {"name_bn": "নোয়াখালী", "name_en": "Noakhali", "division": "চট্টগ্রাম"},
    {"name_bn": "লক্ষ্মীপুর", "name_en": "Lakshmipur", "division": "চট্টগ্রাম"},
    {"name_bn": "চাঁদপুর", "name_en": "Chandpur", "division": "চট্টগ্রাম"},
    {"name_bn": "রাঙ্গামাটি", "name_en": "Rangamati", "division": "চট্টগ্রাম"},
    {"name_bn": "খাগড়াছড়ি", "name_en": "Khagrachhari", "division": "চট্টগ্রাম"},
    {"name_bn": "বান্দরবান", "name_en": "Bandarban", "division": "চট্টগ্রাম"},

    # রাজশাহী বিভাগ (৮টি)
    {"name_bn": "রাজশাহী", "name_en": "Rajshahi", "division": "রাজশাহী"},
    {"name_bn": "বগুড়া", "name_en": "Bogura", "division": "রাজশাহী"},
    {"name_bn": "পাবনা", "name_en": "Pabna", "division": "রাজশাহী"},
    {"name_bn": "সিরাজগঞ্জ", "name_en": "Sirajganj", "division": "রাজশাহী"},
    {"name_bn": "নওগাঁ", "name_en": "Naogaon", "division": "রাজশাহী"},
    {"name_bn": "নাটোর", "name_en": "Natore", "division": "রাজশাহী"},
    {"name_bn": "চাঁপাইনবাবগঞ্জ", "name_en": "Chapai Nawabganj", "division": "রাজশাহী"},
    {"name_bn": "জয়পুরহাট", "name_en": "Joypurhat", "division": "রাজশাহী"},

    # খুলনা বিভাগ (১০টি)
    {"name_bn": "খুলনা", "name_en": "Khulna", "division": "খুলনা"},
    {"name_bn": "যশোর", "name_en": "Jashore", "division": "খুলনা"},
    {"name_bn": "বাগেরহাট", "name_en": "Bagerhat", "division": "খুলনা"},
    {"name_bn": "সাতক্ষীরা", "name_en": "Satkhira", "division": "খুলনা"},
    {"name_bn": "ঝিনাইদহ", "name_en": "Jhenaidah", "division": "খুলনা"},
    {"name_bn": "কুষ্টিয়া", "name_en": "Kushtia", "division": "খুলনা"},
    {"name_bn": "মাগুরা", "name_en": "Magura", "division": "খুলনা"},
    {"name_bn": "মেহেরপুর", "name_en": "Meherpur", "division": "খুলনা"},
    {"name_bn": "নড়াইল", "name_en": "Narail", "division": "খুলনা"},
    {"name_bn": "চুয়াডাঙ্গা", "name_en": "Chuadanga", "division": "খুলনা"},

    # বরিশাল বিভাগ (৬টি)
    {"name_bn": "বরিশাল", "name_en": "Barishal", "division": "বরিশাল"},
    {"name_bn": "পটুয়াখালী", "name_en": "Patuakhali", "division": "বরিশাল"},
    {"name_bn": "ভোলা", "name_en": "Bhola", "division": "বরিশাল"},
    {"name_bn": "পিরোজপুর", "name_en": "Pirojpur", "division": "বরিশাল"},
    {"name_bn": "বরগুনা", "name_en": "Barguna", "division": "বরিশাল"},
    {"name_bn": "ঝালকাঠি", "name_en": "Jhalokati", "division": "বরিশাল"},

    # সিলেট বিভাগ (৪টি)
    {"name_bn": "সিলেট", "name_en": "Sylhet", "division": "সিলেট"},
    {"name_bn": "মৌলভীবাজার", "name_en": "Moulvibazar", "division": "সিলেট"},
    {"name_bn": "হবিগঞ্জ", "name_en": "Habiganj", "division": "সিলেট"},
    {"name_bn": "সুনামগঞ্জ", "name_en": "Sunamganj", "division": "সিলেট"},

    # রংপুর বিভাগ (৮টি)
    {"name_bn": "রংপুর", "name_en": "Rangpur", "division": "রংপুর"},
    {"name_bn": "দিনাজপুর", "name_en": "Dinajpur", "division": "রংপুর"},
    {"name_bn": "কুড়িগ্রাম", "name_en": "Kurigram", "division": "রংপুর"},
    {"name_bn": "গাইবান্ধা", "name_en": "Gaibandha", "division": "রংপুর"},
    {"name_bn": "নীলফামারী", "name_en": "Nilphamari", "division": "রংপুর"},
    {"name_bn": "পঞ্চগড়", "name_en": "Panchagarh", "division": "রংপুর"},
    {"name_bn": "ঠাকুরগাঁও", "name_en": "Thakurgaon", "division": "রংপুর"},
    {"name_bn": "লালমনিরহাট", "name_en": "Lalmonirhat", "division": "রংপুর"},

    # ময়মনসিংহ বিভাগ (৪টি)
    {"name_bn": "ময়মনসিংহ", "name_en": "Mymensingh", "division": "ময়মনসিংহ"},
    {"name_bn": "জামালপুর", "name_en": "Jamalpur", "division": "ময়মনসিংহ"},
    {"name_bn": "নেত্রকোণা", "name_en": "Netrokona", "division": "ময়মনসিংহ"},
    {"name_bn": "শেরপুর", "name_en": "Sherpur", "division": "ময়মনসিংহ"},
]

DISTRICT_NAMES_BN = [d["name_bn"] for d in BANGLADESH_DISTRICTS]


def is_valid_district(district_name: str) -> bool:
    """Check if the provided district name is one of the valid 64 Bangladesh districts."""
    return district_name.strip() in DISTRICT_NAMES_BN


def get_division_for_district(district_name: str) -> str:
    """Return the division name for a given district name in Bengali."""
    for d in BANGLADESH_DISTRICTS:
        if d["name_bn"] == district_name.strip():
            return d["division"]
    return ""
