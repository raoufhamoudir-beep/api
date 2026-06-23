const realProductsDZ = [
    {
        type: "other",  // إكسسوارات + منتجات متنوعة
        product: [
            {
                name: "منظم مقعد السيارة (Car Seat Gap Storage)",
                ShortDescription: "منظم عملي للهاتف والأغراض الصغيرة بين المقاعد، شائع جداً في الجزائر",
                tags: ["سيارات", "إكسسوارات", "تنظيم"],
                price: 1800,
                images: ["https://i.ibb.co/WNpXNtrX/blob.webp", "https://i.ibb.co/Zp8swhcm/blob.webp", "https://i.ibb.co/WjnPwCt/blob.webp", "https://i.ibb.co/6cP40Jx4/blob.webp"]  // يمكنك إضافة روابط صور من مواقع مثل Foorshop أو Ubuy
            },
            {
                name: "قفازات تدفئة كهربائية للشتاء (Heated Gloves)",
                ShortDescription: "قفازات مقاومة للبرد مع تدفئة USB، مطلوبة في الشتاء الجزائري",
                tags: ["شتاء", "إكسسوارات", "تدفئة"],
                price: 4500,
                images: ["https://i.ibb.co/N2ffX0s8/blob.webp", "https://i.ibb.co/pBSygJ8K/blob.webp"]
            }
        ]
    },
    {
        type: "games",  // ألعاب فيديو + إكسسوارات ألعاب
        product: [
            {
                name: "سماعة رأس ألعاب RGB مع ميكروفون (Gaming Headset RGB)",
                ShortDescription: "سماعة جودة عالية مع إضاءة RGB، متوافقة PS5/PC/Xbox",
                tags: ["ألعاب", "سماعات", "RGB"],
                price: 6200,
                images: ["https://i.ibb.co/G4SQkZzv/blob.webp", "https://i.ibb.co/Z6ZxV3VY/blob.webp", "https://i.ibb.co/CKNrknJV/blob.webp"]
            },
            {
                name: "كونترولر لاسلكي للجوال PUBG/Free Fire",
                ShortDescription: "كونترولر تحكم مريح للألعاب الموبايل، شائع عند الشباب",
                tags: ["موبايل", "ألعاب", "كونترولر"],
                price: 3200,
                images: ["https://i.ibb.co/DHC5HQvt/blob.webp"]
            }
        ]
    },
    {
        type: "Home appliances",  // أجهزة منزلية
        product: [
            {
                name: "صينية تسخين كهربائية (Electric Warming Tray)",
                ShortDescription: "صينية لتسخين الطعام والحفاظ على الحرارة، من أكثر المنتجات مبيعاً",
                tags: ["مطبخ", "تسخين", "منزل"],
                price: 8500,
                images: ["https://i.ibb.co/67PWvzh2/blob.webp", "https://i.ibb.co/h1m4hSt6/blob.webp", "https://i.ibb.co/kgcGV5hR/blob.webp"]
            },
            {
                name: "مكنسة كهربائية لاسلكية صغيرة (Cordless Handheld Vacuum)",
                ShortDescription: "مكنسة خفيفة للسيارة والبيت، بطارية قوية",
                tags: ["تنظيف", "منزل", "لاسلكي"],
                price: 9500,
                images: ["https://i.ibb.co/9m0tKQPN/blob.webp", "https://i.ibb.co/V073nN1v/blob.webp"]
            }
        ]
    },
    {
        type: "cosmetics",  // مستحضرات تجميل وعناية
        product: [
            {
                name: "زيت شعر الأرغان المغربي الأصلي 100ml",
                ShortDescription: "زيت طبيعي لتطويل وتغذية الشعر، من أكثر المنتجات طلباً عند النساء",
                tags: ["شعر", "عناية", "طبيعي"],
                price: 2800,
                images: ["https://i.ibb.co/DHZW6LHz/blob.webp", "https://i.ibb.co/qMKz16q2/blob.webp"]
            },
            {
                name: "كريم ترطيب ومفتح Nivea أو Vaseline",
                ShortDescription: "كريم يومي مرطب ومفتح، مبيع بشكل كبير أونلاين",
                tags: ["بشرة", "ترطيب", "تفتيح"],
                price: 1600,
                images: ["https://i.ibb.co/hR1rTHvn/blob.webp", "https://i.ibb.co/WWb0mWRT/blob.webp"]
            }
        ]
    },
    {
        type: "men clothes",  // ملابس رجالي (اسم حسابك يوحي بهذا المجال)
        product: [
            {
                name: "قميص ريان بتصميم إماراتي",
                ShortDescription: "بنطلون عصري واسع (Baggy)، ترند 2025-2026 عند الشباب",
                tags: ["رجالي", "ستريت وير", "جينز"],
                price: 5200,
                images: ["https://i.ibb.co/Fb9pj9Pw/blob.webp", "https://i.ibb.co/x81R8wrq/blob.webp"]
            },
            {
                name: "تيشيرت أوفرسايز بطبعة كلاسيكية",
                ShortDescription: "تيشيرت قطني مريح أوفرسايز، لون أسود أو أبيض، مطلوب جداً",
                tags: ["رجالي", "أوفرسايز", "كاجوال"],
                price: 2800,
                images: ["https://i.ibb.co/ksSC3tT5/blob.webp", "https://i.ibb.co/QvM48K5R/blob.webp"]
            }
        ]
    },
    {
        type: "digital product",  // منتجات رقمية (بدون شحن، ترند قوي في الجزائر 2026)
        product: [
            {
                name: "باقة قوالب Canva احترافية + كورس قصير",
                ShortDescription: "قوالب جاهزة للتصميم + دروس، تباع كثيراً بدون شحن",
                tags: ["رقمي", "Canva", "تصميم"],
                price: 2500,
                images: ["https://i.ibb.co/xKG9D6gb/blob.webp"]
            },
            {
                name: "حسابات بريميوم Netflix / Canva / ChatGPT (شهري)",
                ShortDescription: "اشتراكات مشتركة رخيصة، مطلوبة بقوة في الجزائر",
                tags: ["رقمي", "اشتراك", "بريميوم"],
                price: 1500,
                images: ["https://i.ibb.co/whzkBQtK/blob.webp", "https://i.ibb.co/TBkxn8sx/blob.webp", "https://i.ibb.co/xKG9D6gb/blob.webp"]
            }
        ]
    }
];

module.exports = realProductsDZ;