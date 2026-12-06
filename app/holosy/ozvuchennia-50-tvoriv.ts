// Список творів для озвучення (проєкт «Голоси, які вони можуть почути»).
// Автори йдуть у порядку рейтингу; у кожного автора 1–2 окремі твори, без серіалів.
export type OzvuchennyaAuthor = { author: string; works: { title: string; slug: string }[] }

export const OZVUCHENNYA_50: OzvuchennyaAuthor[] = [
  {
    "author": "Зоряна Грабар",
    "works": [
      {
        "title": "Порожнє крісло або Історія однієї зради",
        "slug": "porozhnie-krislo-abo-istoriia-odniiei-zrady"
      },
      {
        "title": "Майбутнє щастя",
        "slug": "majbutnye-shastya"
      }
    ]
  },
  {
    "author": "Оксана Ільків",
    "works": [
      {
        "title": "Анна",
        "slug": "anna"
      },
      {
        "title": "Хіба серцю заборониш?",
        "slug": "hiba-sercyu-zaboronish"
      }
    ]
  },
  {
    "author": "Таміла Тарасенко",
    "works": [
      {
        "title": "Друг для майже чемпіона",
        "slug": "druh-dlia-maizhe-chempiona"
      }
    ]
  },
  {
    "author": "Анна Войченко",
    "works": [
      {
        "title": "Квартира №13",
        "slug": "kvartira-13"
      },
      {
        "title": "Таємний лист",
        "slug": "tayemnij-list"
      }
    ]
  },
  {
    "author": "Aurelius Odel",
    "works": [
      {
        "title": "Дім номер один",
        "slug": "dim-nomer-odyn"
      }
    ]
  },
  {
    "author": "Наталія Шевель",
    "works": [
      {
        "title": "Пробач",
        "slug": "probach"
      },
      {
        "title": "В обiймах ночi",
        "slug": "v-obijmah-nochi"
      }
    ]
  },
  {
    "author": "Наталія Осипчук",
    "works": [
      {
        "title": "Щоденник у вагоні",
        "slug": "ti-prosto-nagadav-meni-yakoyu-ya-ye-spravzhnoyu"
      },
      {
        "title": "Крихкий світ",
        "slug": "i-zberegti-krihkogo-svitu-pam-yat"
      }
    ]
  },
  {
    "author": "Наталія Василів",
    "works": [
      {
        "title": "Троянда чи будяк",
        "slug": "troyanda-chi-budyak2"
      },
      {
        "title": "Щаслива, наперекір батькам",
        "slug": "shasliva-naperekir-batkam953"
      }
    ]
  },
  {
    "author": "Андрій Романцов",
    "works": [
      {
        "title": "Синдром чиновника",
        "slug": "syndrom-chynovnyka"
      },
      {
        "title": "Писати про Одесу",
        "slug": "pysaty-pro-odesu"
      }
    ]
  },
  {
    "author": "Аліна Слюта",
    "works": [
      {
        "title": "Життя продовжується",
        "slug": "zhyttia-prodovzhuietsia"
      },
      {
        "title": "Жіноче щастя",
        "slug": "zhinoche-shchastia"
      }
    ]
  },
  {
    "author": "Тетяна Біденко",
    "works": [
      {
        "title": "Небо знає",
        "slug": "nebo-znaie"
      },
      {
        "title": "На гостини до юності",
        "slug": "na-hostyny-do-iunosti"
      }
    ]
  },
  {
    "author": "Ганна Мельник",
    "works": [
      {
        "title": "Пригоди міли та пана кота",
        "slug": "prigodi-mili-ta-pana-kota"
      }
    ]
  },
  {
    "author": "Оксана Герасим",
    "works": [
      {
        "title": "Як Сонечко небо прикрашало",
        "slug": "yak-sonechko-nebo-prykrashalo"
      },
      {
        "title": "Заповіт старої яресьчихи",
        "slug": "zapovit-staroyi-yareschihi"
      }
    ]
  },
  {
    "author": "Анастасія Добра",
    "works": [
      {
        "title": "Маленька хазяйка і кухлик молока",
        "slug": "malenka-khaziaika-i-kukhlyk-moloka"
      },
      {
        "title": "Зірка різдвяного дива",
        "slug": "zirka-rizdvianoho-dyva"
      }
    ]
  },
  {
    "author": "Тетяна Комар",
    "works": [
      {
        "title": "Доля",
        "slug": "dolya"
      }
    ]
  },
  {
    "author": "Леонід Данільчик",
    "works": [
      {
        "title": "Тортик з вишенькою і фіолетові коти",
        "slug": "tortik-z-vishenkoyu-i-fioletovi-koti"
      }
    ]
  },
  {
    "author": "Катерина Піскану",
    "works": [
      {
        "title": "Відьма, відьма!",
        "slug": "vidma-vidma"
      },
      {
        "title": "Внуця. Історія про другу дружину мого діда",
        "slug": "vnutsia-istoriia-pro-druhu-druzhynu-moho-dida"
      }
    ]
  },
  {
    "author": "Тетяна Новацька-Тітаренко",
    "works": [
      {
        "title": "Добрий знак",
        "slug": "dobrij-znak"
      },
      {
        "title": "Добре діло роби сміло",
        "slug": "dobre-dilo-roby-smilo"
      }
    ]
  },
  {
    "author": "Анастасія Доброван",
    "works": [
      {
        "title": "Яромир і карпатська легенда",
        "slug": "iaromyr-i-karpatska-lehenda"
      },
      {
        "title": "Микита і пригода в лісі",
        "slug": "mykyta-i-pryhoda-v-lisi"
      }
    ]
  },
  {
    "author": "Ніна Кочубей",
    "works": [
      {
        "title": "Продав дружка",
        "slug": "prodav-druzhka2"
      },
      {
        "title": "Відбився від рук",
        "slug": "vidbivsya-vid-ruk"
      }
    ]
  },
  {
    "author": "Руслана Цицюра",
    "works": [
      {
        "title": "Нерівний шлюб",
        "slug": "nerivnij-shlyub"
      },
      {
        "title": "Зять пізнається в біді",
        "slug": "zyat-piznayetsya-v-bidi"
      }
    ]
  },
  {
    "author": "Тетяна Безушко-Граб",
    "works": [
      {
        "title": "Мрії здійснюються",
        "slug": "mriyi-zdijsnyuyutsya"
      }
    ]
  },
  {
    "author": "Олександра Магомедова",
    "works": [
      {
        "title": "Лісова пригода песика Фітька",
        "slug": "lisova-pryhoda-pesyka-fitka"
      },
      {
        "title": "Одиниця в подарунок",
        "slug": "odynytsia-v-podarunok"
      }
    ]
  },
  {
    "author": "Ходаківська Людмила",
    "works": [
      {
        "title": "Інші",
        "slug": "inshi"
      },
      {
        "title": "Пирогів",
        "slug": "pyrohiv"
      }
    ]
  },
  {
    "author": "Анна Бурбан",
    "works": [
      {
        "title": "Гість нізвідки",
        "slug": "gist-nizvidki"
      },
      {
        "title": "«Хороші» друзі…",
        "slug": "horoshi-druzi"
      }
    ]
  },
  {
    "author": "Оксана Кришталева",
    "works": [
      {
        "title": "Цей мужчина тільки мій!",
        "slug": "cej-muzhchina-tilki-mij"
      },
      {
        "title": "Вишневе бакелітове намисто",
        "slug": "vishneve-bakelitove-namisto"
      }
    ]
  },
  {
    "author": "Марійка Чародійка",
    "works": [
      {
        "title": "Зайчик, який збирав тишу",
        "slug": "zaichyk-iakyi-zbyrav-tyshu"
      }
    ]
  },
  {
    "author": "Наталія Хаммоуда",
    "works": [
      {
        "title": "Чужениця",
        "slug": "chuzhenytsia"
      },
      {
        "title": "Будулай змінив план",
        "slug": "budulaj-zminiv-plan"
      }
    ]
  },
  {
    "author": "Олександр Пономаренко",
    "works": [
      {
        "title": "…коли у серці біль",
        "slug": "koly-u-sertsi-bil"
      },
      {
        "title": "Дитячі сповіді",
        "slug": "dityachi-spovidi"
      }
    ]
  }
]
