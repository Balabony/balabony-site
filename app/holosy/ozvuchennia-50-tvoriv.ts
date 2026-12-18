// Список творів для озвучення (проєкт «Голоси, які вони можуть почути»).
// Автори йдуть у порядку рейтингу дочитувань; у кожного 1–3 окремі твори, без серіалів.
// audio і video: шлях до файлу в /public або повне посилання. Додаємо лише тоді, коли запис справді готовий.
export type OzvuchennyaWork = { title: string; slug: string; audio?: string; audioMinutes?: number; video?: string }
export type OzvuchennyaAuthor = { author: string; works: OzvuchennyaWork[] }

export const OZVUCHENNYA_50: OzvuchennyaAuthor[] = [
  {
    "author": "Зоряна Грабар",
    "works": [
      {
        "title": "Як ми з Ронею впіймали привида",
        "slug": "yak-my-z-roneyu-upiymaly-pryvyda",
        "audio": "/audio/istorii/yak-my-z-roneyu-upiymaly-pryvyda.mp3",
        "audioMinutes": 13
      },
      {
        "title": "Сновида",
        "slug": "snovida",
        "audio": "/audio/istorii/snovida.mp3",
        "audioMinutes": 14
      },
      {
        "title": "Привиди минулого",
        "slug": "prividi-minulogo",
        "audio": "/audio/prividi-minulogo.mp3",
        "audioMinutes": 8
      }
    ]
  },
  {
    "author": "Оксана Ільків",
    "works": [
      {
        "title": "Сестра",
        "slug": "sestra",
        "audio": "/audio/istorii/sestra.mp3",
        "audioMinutes": 28
      },
      {
        "title": "Помилка",
        "slug": "pomilka",
        "audio": "/audio/istorii/pomilka.mp3",
        "audioMinutes": 28
      },
      {
        "title": "Світ для нього",
        "slug": "svit-dlya-nogo",
        "audio": "/audio/svit-dlya-nogo.mp3",
        "audioMinutes": 12
      }
    ]
  },
  {
    "author": "Анна Войченко",
    "works": [
      {
        "title": "Зимова казка",
        "slug": "zimova-kazka",
        "audio": "/audio/istorii/zimova-kazka.mp3",
        "audioMinutes": 15
      },
      {
        "title": "Щасливий камінь",
        "slug": "shaslivij-kamin",
        "audio": "/audio/istorii/shaslivij-kamin.mp3",
        "audioMinutes": 26
      },
      {
        "title": "Квартира №13",
        "slug": "kvartira-13",
        "audio": "/audio/istorii/kvartira-13.mp3",
        "audioMinutes": 9
      },
      {
        "title": "Таємний лист",
        "slug": "tayemnij-list",
        "audio": "/audio/istorii/tayemnij-list.mp3",
        "audioMinutes": 8
      }
    ]
  },
  {
    "author": "Наталія Шевель",
    "works": [
      {
        "title": "Півонії з далеких днів",
        "slug": "pivoniyi-z-dalekih-dniv",
        "audio": "/audio/istorii/pivoniyi-z-dalekih-dniv.mp3",
        "audioMinutes": 27
      },
      {
        "title": "Сім зізнань у любові",
        "slug": "sim-ziznan-u-lyubovi",
        "audio": "/audio/istorii/sim-ziznan-u-lyubovi.mp3",
        "audioMinutes": 19
      }
    ]
  },
  {
    "author": "Наталія Осипчук",
    "works": [
      {
        "title": "Зустріч наша пізня…",
        "slug": "zustrich-nasha-piznya",
        "audio": "/audio/istorii/zustrich-nasha-piznya.mp3",
        "audioMinutes": 21
      },
      {
        "title": "Таємне життя зразкового сім’янина",
        "slug": "tayemne-zhittya-zrazkovogo-sim-yanina",
        "audio": "/audio/istorii/tayemne-zhittya-zrazkovogo-sim-yanina.mp3",
        "audioMinutes": 22
      }
    ]
  },
  {
    "author": "Наталія Василів",
    "works": [
      {
        "title": "Вікно навпроти",
        "slug": "vikno-navproti",
        "audio": "/audio/istorii/vikno-navproti.mp3",
        "audioMinutes": 32
      },
      {
        "title": "Іван Лідович, або Щирі молитви",
        "slug": "ivan-lidovich-abo-shiri-molitvi",
        "audio": "/audio/istorii/ivan-lidovich-abo-shiri-molitvi.mp3",
        "audioMinutes": 29
      }
    ]
  },
  {
    "author": "Андрій Романцов",
    "works": [
      {
        "title": "Синдром чиновника",
        "slug": "syndrom-chynovnyka",
        "audio": "/audio/istorii/syndrom-chynovnyka.mp3",
        "audioMinutes": 9
      },
      {
        "title": "Писати про Одесу",
        "slug": "pysaty-pro-odesu",
        "audio": "/audio/istorii/pysaty-pro-odesu.mp3",
        "audioMinutes": 9
      }
    ]
  },
  {
    "author": "Таміла Тарасенко",
    "works": [
      {
        "title": "День секонду",
        "slug": "den-sekondu",
        "audio": "/audio/istorii/den-sekondu.mp3",
        "audioMinutes": 66
      }
    ]
  },
  {
    "author": "Аліна Слюта",
    "works": [
      {
        "title": "Що таке щастя?",
        "slug": "sho-take-shastya",
        "audio": "/audio/istorii/sho-take-shastya.mp3",
        "audioMinutes": 29
      },
      {
        "title": "Сонечко",
        "slug": "sonechko368",
        "audio": "/audio/istorii/sonechko368.mp3",
        "audioMinutes": 20
      }
    ]
  },
  {
    "author": "Тетяна Біденко",
    "works": [
      {
        "title": "Якби не війна, якби не вона...",
        "slug": "iakby-ne-viina-iakby-ne-vona",
        "audio": "/audio/istorii/iakby-ne-viina-iakby-ne-vona.mp3",
        "audioMinutes": 20
      },
      {
        "title": "Реанімація вальсу",
        "slug": "reanimatsiia-valsu",
        "audio": "/audio/istorii/reanimatsiia-valsu.mp3",
        "audioMinutes": 23
      }
    ]
  },
  {
    "author": "Aurelius Odel",
    "works": [
      {
        "title": "Дім номер один",
        "slug": "dim-nomer-odyn",
        "audio": "/audio/istorii/dim-nomer-odyn.mp3",
        "audioMinutes": 18
      },
      {
        "title": "Коли гасне світло",
        "slug": "koly-hasne-svitlo",
        "audio": "/audio/istorii/koly-hasne-svitlo.mp3",
        "audioMinutes": 16
      }
    ]
  },
  {
    "author": "Оксана Герасим",
    "works": [
      {
        "title": "Рідна кров",
        "slug": "ridna-krov",
        "audio": "/audio/istorii/ridna-krov.mp3",
        "audioMinutes": 31
      }
    ]
  },
  {
    "author": "Анастасія Добра",
    "works": [
      {
        "title": "Маленька хазяйка і кухлик молока",
        "slug": "malenka-khaziaika-i-kukhlyk-moloka",
        "audio": "/audio/istorii/malenka-khaziaika-i-kukhlyk-moloka.mp3",
        "audioMinutes": 13
      },
      {
        "title": "Зірка різдвяного дива",
        "slug": "zirka-rizdvianoho-dyva",
        "audio": "/audio/istorii/zirka-rizdvianoho-dyva.mp3",
        "audioMinutes": 25
      },
      {
        "title": "Микита і забутий ставок",
        "slug": "mykyta-i-zabutyi-stavok",
        "audio": "/audio/istorii/mykyta-i-zabutyi-stavok.mp3",
        "audioMinutes": 17
      }
    ]
  },
  {
    "author": "Ірина Агафонова-Ясінська",
    "works": [
      {
        "title": "До останнього скельця",
        "slug": "do-ostannogo-skelcya",
        "audio": "/audio/istorii/do-ostannogo-skelcya.mp3",
        "audioMinutes": 31
      },
      {
        "title": "Тонкий паросток",
        "slug": "tonkij-parostok",
        "audio": "/audio/istorii/tonkij-parostok.mp3",
        "audioMinutes": 30
      }
    ]
  },
  {
    "author": "Катерина Піскану",
    "works": [
      {
        "title": "Відьма, відьма!",
        "slug": "vidma-vidma",
        "audio": "/audio/istorii/vidma-vidma.mp3",
        "audioMinutes": 11
      },
      {
        "title": "Внуця. Історія про другу дружину мого діда",
        "slug": "vnutsia-istoriia-pro-druhu-druzhynu-moho-dida",
        "audio": "/audio/istorii/vnutsia-istoriia-pro-druhu-druzhynu-moho-dida.mp3",
        "audioMinutes": 15
      }
    ]
  },
  {
    "author": "Тетяна Новацька-Тітаренко",
    "works": [
      {
        "title": "Добрий знак",
        "slug": "dobrij-znak",
        "audio": "/audio/istorii/dobrij-znak.mp3",
        "audioMinutes": 18
      },
      {
        "title": "Добрий чоловік",
        "slug": "dobrij-cholovik625",
        "audio": "/audio/istorii/dobrij-cholovik625.mp3",
        "audioMinutes": 17
      }
    ]
  },
  {
    "author": "Тетяна Комар",
    "works": [
      {
        "title": "Родинні тенета",
        "slug": "rodinni-teneta",
        "audio": "/audio/istorii/rodinni-teneta.mp3",
        "audioMinutes": 47
      }
    ]
  },
  {
    "author": "Ніна Кочубей",
    "works": [
      {
        "title": "Продав дружка",
        "slug": "prodav-druzhka2",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Prodav_druzhka_Nina_Kochubei_pravlenyi_naholos%20(1).mp3",
        "audioMinutes": 15
      }
    ]
  },
  {
    "author": "Тетяна Безушко-Граб",
    "works": [
      {
        "title": "Мрії здійснюються",
        "slug": "mriyi-zdijsnyuyutsya",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Mrii_zdiisniuiutsia_Bezushko_Hrab.mp3",
        "audioMinutes": 8
      },
      {
        "title": "Усе вчасно",
        "slug": "use-vchasno",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Use_vchasno_Bezushko_Hrab.mp3",
        "audioMinutes": 2
      }
    ]
  },
  {
    "author": "Олександр Трегубов",
    "works": [
      {
        "title": "Ексклюзивне інтерв’ю",
        "slug": "ekskliuzyvne-interviu",
        "audio": "/audio/istorii/ekskliuzyvne-interviu.mp3",
        "audioMinutes": 14
      }
    ]
  },
  {
    "author": "Людмила Ходаківська",
    "works": [
      {
        "title": "Інші",
        "slug": "inshi",
        "audio": "/audio/istorii/inshi.mp3",
        "audioMinutes": 21
      },
      {
        "title": "Пирогів",
        "slug": "pyrohiv",
        "audio": "/audio/istorii/pyrohiv.mp3",
        "audioMinutes": 17
      },
      {
        "title": "Хмаринка",
        "slug": "khmarynka",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Khmarynka_Khodakivska.mp3",
        "audioMinutes": 7
      },
      {
        "title": "Ліхтарик",
        "slug": "likhtaryk",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Likhtaryk_Khodakivska.mp3",
        "audioMinutes": 8
      }
    ]
  },
  {
    "author": "Наталія Хаммоуда",
    "works": [
      {
        "title": "Диво",
        "slug": "divo",
        "audio": "/audio/istorii/divo.mp3",
        "audioMinutes": 38
      },
      {
        "title": "Дякуй Богові, що ти не вона",
        "slug": "dyakuj-bogovi-sho-ti-ne-vona",
        "audio": "/audio/istorii/dyakuj-bogovi-sho-ti-ne-vona.mp3",
        "audioMinutes": 24
      }
    ]
  },
  {
    "author": "Марійка Чародійка",
    "works": [
      {
        "title": "Зайчик, який збирав тишу",
        "slug": "zaichyk-iakyi-zbyrav-tyshu",
        "audio": "/audio/istorii/zaichyk-iakyi-zbyrav-tyshu.mp3",
        "audioMinutes": 8,
        "video": "/video/istorii/zaichyk-iakyi-zbyrav-tyshu.mp4"
      }
    ]
  },
  {
    "author": "Любов Шишацька",
    "works": [
      {
        "title": "Щасливий білет",
        "slug": "shaslivij-bilet",
        "audio": "/audio/istorii/shaslivij-bilet.mp3",
        "audioMinutes": 25
      },
      {
        "title": "Наснись мені живою",
        "slug": "nasnis-meni-zhivoyu",
        "audio": "/audio/istorii/nasnis-meni-zhivoyu.mp3",
        "audioMinutes": 42
      }
    ]
  },
  {
    "author": "Марта Рожко",
    "works": [
      {
        "title": "Хвороба серця",
        "slug": "khvoroba-sertsia",
        "audio": "/audio/istorii/khvoroba-sertsia.mp3",
        "audioMinutes": 28
      }
    ]
  },
  {
    "author": "Олександр Дубовик",
    "works": [
      {
        "title": "Підступна дієта",
        "slug": "pidstupna-diyeta",
        "audio": "/audio/istorii/pidstupna-diyeta.mp3",
        "audioMinutes": 27
      }
    ]
  },
  {
    "author": "Ольга-Варвара Відєєва",
    "works": [
      {
        "title": "Відьма з окраїни",
        "slug": "vidma-z-okrayini",
        "audio": "/audio/istorii/vidma-z-okrayini.mp3",
        "audioMinutes": 16
      }
    ]
  },
  {
    "author": "Юрій Багрянцев",
    "works": [
      {
        "title": "Сповідь вчительки",
        "slug": "spovid-vchitelki",
        "audio": "/audio/istorii/spovid-vchitelki.mp3",
        "audioMinutes": 24
      }
    ]
  },
  {
    "author": "Ірина Омельченко",
    "works": [
      {
        "title": "Симпатюля",
        "slug": "simpatyulya",
        "audio": "/audio/istorii/simpatyulya.mp3",
        "audioMinutes": 40
      },
      {
        "title": "Поліна",
        "slug": "polina",
        "audio": "/audio/istorii/polina.mp3",
        "audioMinutes": 27
      }
    ]
  },
  {
    "author": "Олександр Пономаренко",
    "works": [
      {
        "title": "Твір про біль",
        "slug": "koly-u-sertsi-bil",
        "audio": "/audio/istorii/koly-u-sertsi-bil.mp3",
        "audioMinutes": 7
      },
      {
        "title": "Дитячі сповіді",
        "slug": "dityachi-spovidi",
        "audio": "/audio/istorii/dityachi-spovidi.mp3",
        "audioMinutes": 7
      }
    ]
  },
  {
    "author": "Євген Волощенко",
    "works": [
      {
        "title": "Осіння насолода",
        "slug": "osinnia-nasoloda",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Osinnia_nasoloda_Voloshchenko.mp3",
        "audioMinutes": 1
      }
    ]
  },
  {
    "author": "Олександра Магомедова",
    "works": [
      {
        "title": "Лісова пригода песика Фітька",
        "slug": "lisova-pryhoda-pesyka-fitka",
        "audio": "/audio/istorii/lisova-pryhoda-pesyka-fitka.mp3",
        "audioMinutes": 9
      }
    ]
  },
  {
    "author": "Олена Ковтун",
    "works": [
      {
        "title": "Осіння замальовка",
        "slug": "osinnia-zamalovka",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Osinnia_zamalovka_Kovtun.mp3",
        "audioMinutes": 1
      }
    ]
  },
  {
    "author": "Ганна Мельник",
    "works": [
      {
        "title": "Пригоди Міли та пана кота",
        "slug": "prigodi-mili-ta-pana-kota",
        "audio": "/audio/istorii/prigodi-mili-ta-pana-kota.mp3",
        "audioMinutes": 8
      }
    ]
  },
  {
    "author": "Галина Філонюк",
    "works": [
      {
        "title": "Я чекатиму, сину!",
        "slug": "ya-chekatimu-sinu",
        "audio": "https://swwzsrtbfjsdsmpgfpsk.supabase.co/storage/v1/object/public/Audio/Balabony_Ya_chekatymu_synu_Filoniuk.mp3",
        "audioMinutes": 2
      }
    ]
  },
  {
    "author": "Оксана Кришталева",
    "works": [
      {
        "title": "Ніна в теплій хустині",
        "slug": "nina-v-teplij-hustini",
        "audio": "/audio/istorii/nina-v-teplij-hustini.mp3",
        "audioMinutes": 11
      }
    ]
  },
  {
    "author": "Леонід Данільчик",
    "works": [
      {
        "title": "Тортик з вишенькою і фіолетові коти",
        "slug": "tortik-z-vishenkoyu-i-fioletovi-koti",
        "audio": "/audio/istorii/tortik-z-vishenkoyu-i-fioletovi-koti.mp3",
        "audioMinutes": 12
      }
    ]
  },
  {
    "author": "Олена Міхалець",
    "works": [
      {
        "title": "Покута або лік від гріха. Серія 1",
        "slug": "pokuta-abo-lik-vid-hrikha-seriia-1",
        "audio": "/audio/istorii/pokuta-abo-lik-vid-hrikha-seriia-1.mp3",
        "audioMinutes": 14
      }
    ]
  }

]
