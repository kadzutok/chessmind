'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

const PLAYERS = [
  { name: 'Магнус Карлсен', id: 'magnus_carlsen', rating: '2882', winRate: '72%', followers: '2.5M', image: '/players/magnus_carlsen.jpg', elo: 2882, rank: 'Пик #1', desc: 'Считается величайшим шахматистом всех времен с самым высоким рейтингом в истории.' },
  { name: 'Гарри Каспаров', id: 'garry_kasparov', rating: '2851', winRate: '68%', followers: '1.2M', image: '/players/garry_kasparov.jpg', elo: 2851, rank: 'Мир #1', desc: 'Легендарный гроссмейстер, известный своим доминированием и невероятным тактическим видением.' },
  { name: 'Хикару Накамура', id: 'hikaru_nakamura', rating: '2808', winRate: '70%', followers: '2M', image: '/players/hikaru_nakamura.jpg', elo: 2808, rank: 'Мир #2', desc: 'Король блица и один из самых популярных шахматных стримеров в мире.' },
  { name: 'Жансая Абдумалик', id: 'zhansaya_abdumalik', rating: '2505', winRate: '64%', followers: '250K', image: '/players/zhansaya_abdumalik.jpg', elo: 2505, rank: 'Гроссмейстер', desc: 'Первая чемпионка мира до 20 лет из Казахстана и ведущий международный гроссмейстер.' },
  { name: 'Бибисара Асаубаева', id: 'bibisara_assaubayeva', rating: '2469', winRate: '66%', followers: '300K', image: '/players/bibisara_assaubayeva.jpg', elo: 2469, rank: 'Чемпионка Мира', desc: 'Двукратная чемпионка мира по блицу и гордость казахстанских шахмат.' },
  { name: 'Алишер Сулейменов', id: 'alisher_suleimenov', rating: '2512', winRate: '61%', followers: '150K', image: '/players/alisher_suleimenov.jpg', elo: 2512, rank: 'Гроссмейстер', desc: 'Казахстанский ГМ, шокировавший мир победой над Магнусом Карлсеном на Qatar Masters 2023.' },
  { name: 'Виши Ананд', id: 'vishy_anand', rating: '2817', winRate: '67%', followers: '1.1M', image: '/players/vishy_anand.jpg', elo: 2817, rank: 'Легенда', desc: '«Тигр из Мадраса», бывший чемпион мира и пионер индийских шахмат.' },
  { name: 'Владимир Крамник', id: 'vladimir_kramnik', rating: '2811', winRate: '65%', followers: '450K', image: '/players/vladimir_kramnik.jpg', elo: 2811, rank: 'Чемпион Мира', desc: 'Человек, победивший Каспарова, известный своим глубоким позиционным пониманием.' },
  { name: 'Левон Аронян', id: 'levon_aronian', rating: '2830', winRate: '66%', followers: '320K', image: '/players/levon_aronian.jpg', elo: 2830, rank: 'Мир #10', desc: 'Один из самых креативных гроссмейстеров, герой Армении и мировая икона.' },
  { name: 'Ринат Джумабаев', id: 'rinat_jumabayev', rating: '2604', winRate: '62%', followers: '120K', image: '/players/rinat_jumabayev.jpg', elo: 2604, rank: 'Гроссмейстер', desc: 'Ведущий казахстанский игрок и многократный чемпион страны.' },
  { name: 'Динара Садуакасова', id: 'dinara_saduakassova', rating: '2435', winRate: '63%', followers: '180K', image: '/players/dinara_saduakassova.jpg', elo: 2435, rank: 'Гроссмейстер', desc: 'Чемпионка мира среди девушек и активный популяризатор шахмат в Центральной Азии.' },
  { name: 'Дармен Садвакасов', id: 'darmen_sadvakasov', rating: '2620', winRate: '65%', followers: '100K', image: '/players/darmen_sadvakasov.jpg', elo: 2620, rank: 'Легендарный ГМ', desc: 'Бывший чемпион мира среди юниоров и одна из самых влиятельных фигур в казахстанских шахматах.' },
  { name: 'Муртас Кажгалеев', id: 'murtas_kazhgaleyev', rating: '2580', winRate: '63%', followers: '80K', image: '/players/murtas_kazhgaleyev.jpg', elo: 2580, rank: 'Гроссмейстер', desc: 'Опытный гроссмейстер и победитель многочисленных международных турниров.' },
  { name: 'Бобби Фишер', id: 'bobby_fischer', rating: '2785', winRate: '75%', followers: '800K', image: '/players/bobby_fischer.jpg', elo: 2785, rank: 'Чемпион Мира', desc: 'Загадочный гений, чья игра коренным образом изменила теоретическую базу шахмат.' },
  { name: 'Михаил Таль', id: 'mikhail_tal', rating: '2705', winRate: '65%', followers: '600K', image: '/players/mikhail_tal.jpg', elo: 2705, rank: 'Чемпион Мира', desc: '«Кудесник из Риги», знаменитый своими невероятными жертвами и атакующей игрой.' },
  { name: 'Дин Лижэнь', id: 'ding_liren', rating: '2780', winRate: '68%', followers: '400K', image: '/players/ding_liren.jpg', elo: 2780, rank: 'Чемпион Мира', desc: 'Действующий чемпион мира, известный своей стойкостью и глубоким расчетом.' },
  { name: 'Алиреза Фирузджа', id: 'alireza_firouzja', rating: '2775', winRate: '67%', followers: '350K', image: '/players/alireza_firouzja.jpg', elo: 2775, rank: 'Мир #6', desc: 'Самый молодой игрок, преодолевший отметку 2800 ELO, представляющий будущее шахмат.' },
  { name: 'Ян Непомнящий', id: 'ian_nepomniachtchi', rating: '2770', winRate: '66%', followers: '280K', image: '/players/ian_nepomniachtchi.jpg', elo: 2770, rank: 'Мир #7', desc: 'Двукратный претендент на звание чемпиона мира и мастер динамичной игры.' },
  { name: 'Фабиано Каруана', id: 'fabiano_caruana', rating: '2844', winRate: '69%', followers: '400K', image: '/players/fabiano_caruana.jpg', elo: 2844, rank: 'Мир #3', desc: 'Третий по рейтингу игрок в истории, известный своей подготовкой в дебютах.' },
  { name: 'Аниш Гири', id: 'anish_giri', rating: '2797', winRate: '64%', followers: '600K', image: '/players/anish_giri.jpg', elo: 2797, rank: 'Мир #5', desc: 'Один из самых теоретически подкованных игроков и харизматичная фигура в шахматных медиа.' },
  { name: 'Уэсли Со', id: 'wesley_so', rating: '2822', winRate: '68%', followers: '200K', image: '/players/wesley_so.jpg', elo: 2822, rank: 'Легенда', desc: 'Чемпион мира по шахматам Фишера и игрок с невероятно солидным стилем.' },
  { name: 'Гукеш Доммараджу', id: 'gukesh_d', rating: '2794', winRate: '70%', followers: '300K', image: '/players/gukesh_d.jpg', elo: 2794, rank: 'Претендент', desc: 'Самый молодой победитель турнира претендентов в истории, представляющий новую волну талантов.' },
  { name: 'Рамешбабу Прагнанандха', id: 'praggnanandhaa_r', rating: '2747', winRate: '69%', followers: '500K', image: '/players/praggnanandhaa_r.jpg', elo: 2747, rank: 'Гроссмейстер', desc: 'Юный вундеркинд, который поразил мир своей победой над Магнусом Карлсеном.' },
  { name: 'Петр Костенко', id: 'petr_kostenko', rating: '2480', winRate: '58%', followers: '30K', image: '/players/petr_kostenko.jpg', elo: 2480, rank: 'Гроссмейстер', desc: 'Опытный казахстанский гроссмейстер и известный шахматный тренер.' },
  { name: 'Абиманью Мишра', id: 'abhimanyu_mishra', rating: '2627', winRate: '68%', followers: '100K', image: '/players/abhimanyu_mishra.jpg', elo: 2627, rank: 'Самый молодой ГМ', desc: 'Самый молодой гроссмейстер в истории, получивший титул всего в 12 лет.' },
  { name: 'Юдит Полгар', id: 'judit_polgar', rating: '2735', winRate: '66%', followers: '450K', image: '/players/judit_polgar.jpg', elo: 2735, rank: 'Легенда', desc: 'Сильнейшая шахматистка всех времен, единственная женщина в топ-10 мира.' },
  { name: 'Нодирбек Абдусатторов', id: 'nodirbek_abdusattorov', rating: '2765', winRate: '70%', followers: '200K', image: '/players/nodirbek_abdusattorov.jpg', elo: 2765, rank: 'Мир #4', desc: 'Чемпион мира по рапиду в 17 лет, представляющий мощь узбекской шахматной школы.' },
  { name: 'Хоу Ифань', id: 'hou_yifan', rating: '2658', winRate: '67%', followers: '150K', image: '/players/hou_yifan.jpg', elo: 2658, rank: 'Легенда', desc: 'Самая молодая женщина в истории, квалифицировавшаяся на титул гроссмейстера.' },
  { name: 'Арджун Эригайси', id: 'arjun_erigaisi', rating: '2778', winRate: '71%', followers: '180K', image: '/players/arjun_erigaisi.jpg', elo: 2778, rank: 'Мир #4', desc: 'Сенсация из Индии, известный своим агрессивным и креативным стилем игры.' },
  { name: 'Нихал Сарин', id: 'nihal_sarin', rating: '2698', winRate: '69%', followers: '300K', image: '/players/nihal_sarin.jpg', elo: 2698, rank: 'Король Скорости', desc: 'Юный вундеркинд и один из лучших игроков в скоростные шахматы в мире.' },
  { name: 'Видит Гуджрати', id: 'vidit_gujrathi', rating: '2722', winRate: '65%', followers: '400K', image: '/players/vidit_gujrathi.jpg', elo: 2722, rank: 'Гроссмейстер', desc: 'Топовый индийский гроссмейстер и победитель FIDE Grand Swiss 2023.' },
  { name: 'Рамешбабу Вайшали', id: 'vaishali_r', rating: '2500', winRate: '66%', followers: '100K', image: '/players/vaishali_r.jpg', elo: 2500, rank: 'Гроссмейстер', desc: 'Сестра Прагнанандхи и одна из сильнейших шахматисток мира.' },
  { name: 'Конеру Хампи', id: 'koneru_humpy', rating: '2550', winRate: '65%', followers: '120K', image: '/players/koneru_humpy.jpg', elo: 2550, rank: 'Легенда', desc: 'Бывшая чемпионка мира по рапиду и одна из величайших шахматисток.' },
]

export default function ExplorePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-black pt-[180px] pb-32 px-6">
      <div className="absolute inset-0 spotlight -z-10" />
      
      <div className="max-w-7xl mx-auto flex flex-col items-center" style={{ transform: 'translateX(-20px)' }}>
        <header className="text-center mb-24 max-w-4xl" style={{ marginTop: '142px', position: 'relative', left: '222px' }}>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: '24px' }}
          >
            <h1 style={{ fontSize: '5rem', fontWeight: 900, letterSpacing: '-0.06em', color: 'white', lineHeight: 1.1 }}>
              Hall of <span style={{ color: 'var(--accent)' }}>Fame</span>
            </h1>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ color: 'var(--text-muted)', fontSize: '1.4rem', lineHeight: 1.6 }}
          >
            Чествование легенд прошлого и икон настоящего. 
            Погрузитесь в истории величайших умов, когда-либо игравших в эту игру.
          </motion.p>
        </header>

        <div className="w-full flex justify-center" style={{ transform: 'translate(202px, 122px)' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 justify-center justify-items-center">
            {PLAYERS.map((player, idx) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05, type: 'spring', stiffness: 100 }}
                onClick={() => router.push(`/player/${player.id}`)}
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.02)', 
                  padding: '24px', 
                  borderRadius: '40px', 
                  width: '320px', 
                  cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(20px)',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
                className="hover:border-white/20 hover:-translate-y-4 group hover:bg-white/5 hover:shadow-indigo-500/10"
              >
                <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: '32px', overflow: 'hidden', marginBottom: '24px', position: 'relative' }}>
                  <img 
                    src={player.image} 
                    alt={player.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.8s ease' }}
                    className="group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=random&size=512`
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.02em' }}>
                    {player.name}
                  </h3>
                  <svg style={{ width: '18px', height: '18px', color: 'var(--accent)' }} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                
                <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px', lineHeight: 1.6, height: '64px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                  {player.desc}
                </p>

                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 8px 8px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em' }}>Рейтинг</span>
                    <span style={{ fontSize: '20px', fontWeight: 900, color: 'var(--accent)', textShadow: '0 0 20px rgba(99,102,241,0.3)' }}>{player.elo}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em' }}>Статус</span>
                    <span style={{ fontSize: '14px', color: 'white', fontWeight: 800 }}>{player.rank}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
