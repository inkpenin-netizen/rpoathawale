export const districts =
  "Ariyalur|Chengalpattu|Chennai|Coimbatore|Cuddalore|Dharmapuri|Dindigul|Erode|Kallakurichi|Kancheepuram|Karur|Krishnagiri|Madurai|Mayiladuthurai|Nagapattinam|Kanniyakumari|Namakkal|Perambalur|Pudukkottai|Ramanathapuram|Ranipet|Salem|Sivaganga|Tenkasi|Thanjavur|Theni|Thoothukudi|Tiruchirappalli|Tirunelveli|Tirupathur|Tiruppur|Tiruvallur|Tiruvannamalai|Tiruvarur|Vellore|Viluppuram|Virudhunagar|The Nilgiris".split(
    "|",
  );
const ta =
  "அரியலூர்|செங்கல்பட்டு|சென்னை|கோயம்புத்தூர்|கடலூர்|தருமபுரி|திண்டுக்கல்|ஈரோடு|கள்ளக்குறிச்சி|காஞ்சிபுரம்|கரூர்|கிருஷ்ணகிரி|மதுரை|மயிலாடுதுறை|நாகப்பட்டினம்|கன்னியாகுமரி|நாமக்கல்|பெரம்பலூர்|புதுக்கோட்டை|இராமநாதபுரம்|இராணிப்பேட்டை|சேலம்|சிவகங்கை|தென்காசி|தஞ்சாவூர்|தேனி|தூத்துக்குடி|திருச்சிராப்பள்ளி|திருநெல்வேலி|திருப்பத்தூர்|திருப்பூர்|திருவள்ளூர்|திருவண்ணாமலை|திருவாரூர்|வேலூர்|விழுப்புரம்|விருதுநகர்|நீலகிரி".split(
    "|",
  );
export const distName = (n) => ta[districts.indexOf(n)] || n;
export const defaults = {
  phone: "6382565435",
  phone2: "8097046691",
  email: "rpiathawaletamilnadu@gmail.com",
  address: [
    "Plot No. 2, 1st Floor, Saravana Towers, Millenium Town Phase 2, Adayalampattu, Vanagaram, Chennai – 600095",
    "எண் 2, முதல் தளம், சரவணா டவர்ஸ், மில்லினியம் டவுன் பகுதி 2, அடையாளம்பட்டு, வானகரம், சென்னை – 600095",
  ],
  facebook: "",
  instagram: "",
  youtube: "",
  banners: [
    {
      title: ["Republican Party of India", "இந்திய குடியரசுக் கட்சி"],
      accent: ["(Athawale)", "(அத்வாலே)"],
      label: ["Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு"],
      copy: [
        "Inspired by the constitutional values and principles of Dr. B.R. Ambedkar.",
        "டாக்டர் பி. ஆர். அம்பேத்கரின் கொள்கைகள் மற்றும் அரசியலமைப்பு விழுமியங்களால் ஈர்க்கப்பட்ட இயக்கம்.",
      ],
      image: "/img/coast.webp",
      mobile: "",
    },
    {
      title: ["Our History &", "நமது வரலாறும்"],
      accent: ["Constitutional Values", "அரசியலமைப்பு மதிப்புகளும்"],
      label: ["Our legacy", "நமது மரபு"],
      copy: [
        "Our work for social justice draws on Dr. B.R. Ambedkar’s vision of equality and human dignity.",
        "சமத்துவம் மற்றும் மனித கண்ணியம் குறித்த அம்பேத்கரின் சிந்தனையே நமது சமூக நீதிப் பணிக்கு அடித்தளம்.",
      ],
      image: "/img/legacy.webp",
      mobile: "",
    },
    {
      title: ["Tamil Nadu", "தமிழ்நாடு"],
      accent: ["Digital Membership", "இணையவழி உறுப்பினர் பதிவு"],
      label: ["Membership services", "உறுப்பினர் சேவைகள்"],
      copy: [
        "Complete your registration to download your ID card and welcome letter immediately.",
        "பதிவை முடித்தவுடன் உறுப்பினர் அட்டையையும் வரவேற்புக் கடிதத்தையும் பதிவிறக்கலாம்.",
      ],
      image: "/img/athw.webp",
      mobile: "",
    },
  ],
  about: [
    "The Republican Party of India (Athawale) works for equality, social justice and the dignity of marginalised communities. In Tamil Nadu, the state unit connects local communities with the national movement.",
    "இந்திய குடியரசுக் கட்சி (அத்வாலே) ஒடுக்கப்பட்ட மக்களின் சமத்துவம், சமூக நீதி மற்றும் கண்ணியத்திற்காகப் பணியாற்றுகிறது. தமிழக மக்களைத் தேசிய இயக்கத்துடன் மாநிலப் பிரிவு இணைக்கிறது.",
  ],
  history: [
    "The Republican Party of India was formed in 1957, following Dr. B.R. Ambedkar’s proposal for a broad republican movement. The Athawale wing carries forward his work for political representation, access to education and equal rights. The Tamil Nadu unit is led by M.A. Soosai.",
    "டாக்டர் பி. ஆர். அம்பேத்கரின் குடியரசு இயக்கம் குறித்த முன்மொழிவைத் தொடர்ந்து 1957 இல் இந்திய குடியரசுக் கட்சி உருவானது. அரசியல் பிரதிநிதித்துவம், கல்வி வாய்ப்பு, சம உரிமைகளுக்கான அவரது பணிகளை அத்வாலே பிரிவு தொடர்கிறது. தமிழகப் பிரிவை எம். ஏ. சூசை வழிநடத்துகிறார்.",
  ],
  leaders: [
    {
      name: ["Dr. B.R. Ambedkar", "டாக்டர் பி. ஆர். அம்பேத்கர்"],
      role: ["Ideological inspiration", "கொள்கை வழிகாட்டி"],
      bio: [
        "As chair of the Constitution’s Drafting Committee, Dr. Ambedkar helped shape the constitutional protections that guide our work.",
        "அரசியலமைப்பு வரைவுக் குழுத் தலைவராக அம்பேத்கர் வகுத்த உரிமைகள் நமது பணிக்கு வழிகாட்டுகின்றன.",
      ],
      image: "/img/legacy.webp",
    },
    {
      name: ["Shri Ramdas Athawale", "திரு. ராம்தாஸ் அத்வாலே"],
      role: ["National leadership", "தேசியத் தலைமை"],
      bio: [
        "Shri Ramdas Athawale leads the Republican Party of India (Athawale) at the national level.",
        "திரு. ராம்தாஸ் அத்வாலே தேசிய அளவில் இந்திய குடியரசுக் கட்சியை (அத்வாலே) வழிநடத்துகிறார்.",
      ],
      image: "/img/athw.webp",
    },
    {
      name: ["M.A. Soosai", "எம். ஏ. சூசை"],
      role: ["Tamil Nadu State President", "தமிழ்நாடு மாநிலத் தலைவர்"],
      bio: [
        "M.A. Soosai coordinates the party’s work with districts and members across Tamil Nadu.",
        "எம். ஏ. சூசை தமிழகம் முழுவதும் மாவட்டங்கள் மற்றும் உறுப்பினர்களுடன் கட்சிப் பணிகளை ஒருங்கிணைக்கிறார்.",
      ],
      image: "/img/Fr.jpg",
    },
  ],
  news: [
    {
      title: ["Tamil Nadu leadership", "தமிழ்நாடு தலைமை"],
      body: [
        "Shri Ramdas Athawale with Tamil Nadu State President M.A. Soosai.",
        "தமிழ்நாடு மாநிலத் தலைவர் எம். ஏ. சூசையுடன் திரு. ராம்தாஸ் அத்வாலே.",
      ],
      image: "/img/Fr.jpg",
      date: "",
    },
    {
      title: ["From the party archives", "கட்சியின் ஆவணங்களிலிருந்து"],
      body: [
        "Explore photographs from the Dalit Panther movement in our historical collection.",
        "தலித் பாந்தர் இயக்கப் புகைப்படங்களை நமது வரலாற்றுத் தொகுப்பில் காணலாம்.",
      ],
      image: "/img/DALIT-PANTHER-1.webp",
      date: "",
    },
  ],
  gallery: [
    "CM.jpg",
    "DALIT-PANTHER-1.webp",
    "Fr.jpg",
    "RDA-AS.webp",
    "DALIT-PANTHER-3.webp",
    "RDA-WITH-NM.webp",
    "athw.webp",
    "Logo.jpg",
  ].map((f, i) => ({
    image: "/img/" + f,
    title: [
      ["Tamil Nadu meeting", "தமிழ்நாடு சந்திப்பு"],
      ["Dalit Panther movement", "தலித் பாந்தர் இயக்கம்"],
      [
        "Tamil Nadu State President M.A. Soosai and Shri Ramdas Athawale",
        "எம். ஏ. சூசை மற்றும் திரு. ராம்தாஸ் அத்வாலே",
      ],
      ["Shri Ramdas Athawale and Amit Shah", "ராம்தாஸ் அத்வாலே மற்றும் அமித் ஷா"],
      ["Portrait from the archives", "வரலாற்றுப் படம்"],
      [
        "Shri Ramdas Athawale and Narendra Modi",
        "ராம்தாஸ் அத்வாலே மற்றும் நரேந்திர மோடி",
      ],
      ["Shri Ramdas Athawale", "திரு. ராம்தாஸ் அத்வாலே"],
      ["Party emblem", "கட்சிச் சின்னம்"],
    ][i],
    category: [1, 4, 7].includes(i) ? "archive" : "leadership",
  })),
  districts,
  terms: [
    "Apply in your own name and provide accurate information. Membership is voluntary and starts when you complete registration. Membership cards are personal, non-transferable and valid only while membership is active. Contact the state office for corrections, withdrawal or other queries.",
    "உங்கள் பெயரில் விண்ணப்பித்து உண்மையான தகவல்களை வழங்கவும். உறுப்பினர் சேர்க்கை தன்னார்வமானது. பதிவு முடிந்தவுடன் உறுப்பினர் தகுதி தொடங்கும். உறுப்பினர் அட்டையை மற்றவருக்கு மாற்ற முடியாது. உறுப்பினர் தகுதி உள்ளவரை மட்டுமே அது செல்லும். திருத்தம், விலகல் அல்லது பிற கேள்விகளுக்கு மாநில அலுவலகத்தை அணுகவும்.",
  ],
  privacy: [
    "The Tamil Nadu unit uses your contact details, photograph and declarations to register your membership and issue your card. Your signed-in account protects your record. Your contact number is used for administration and duplicate checks. Only authorised staff can review applications. Anyone with your verification QR can check your card number and status. Drafts expire after 30 days. Contact the office for access, correction or deletion requests. Never upload Aadhaar, bank passwords or account statements.",
    "தமிழகப் பிரிவு உங்கள் விண்ணப்பம் மற்றும் அட்டைக்காகத் தொடர்பு விவரங்கள், புகைப்படம், உறுதிமொழிகளைப் பயன்படுத்துகிறது. உங்கள் பதிவை உள்நுழைந்த கணக்கு பாதுகாக்கிறது. கைபேசி எண் தொடர்புக்கும் மீண்டும் பதிவு செய்வதைத் தவிர்க்கவும் பயன்படுகிறது. அனுமதிக்கப்பட்ட அலுவலர்கள் மட்டுமே விண்ணப்பங்களைப் பார்க்க முடியும். QR மூலம் அட்டை எண்ணையும் நிலையையும் சரிபார்க்கலாம். வரைவுகள் 30 நாட்களில் காலாவதியாகும். தகவல்களைப் பெற, திருத்த அல்லது நீக்க அலுவலகத்தை அணுகவும். ஆதார், கடவுச்சொல் அல்லது வங்கி அறிக்கையைப் பதிவேற்ற வேண்டாம்.",
  ],
  card: {
    color: "#063687",
    prefix: "RPI/TN",
    years: 0,
    designation: "State President",
    qr: "right",
    front: "classic",
    back: "portrait",
    logo: "/img/emblem.jpg",
    portrait: "/img/president.jpg",
    ambedkar: "/img/ambedkar.jpg",
    signature: "",
    background: "",
    title: ["MEMBERSHIP IDENTITY CARD", "உறுப்பினர் அடையாள அட்டை"],
    conditions: [
      "For party membership only. Non-transferable. Return to the state office if found.",
      "கட்சி உறுப்பினர் பயன்பாட்டிற்கு மட்டும். மாற்ற இயலாது. கண்டெடுத்தால் மாநில அலுவலகத்தில் ஒப்படைக்கவும்.",
    ],
  },
};
