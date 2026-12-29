import { FIFA_COUNTRIES } from './fifaCountries'

export interface NamePool {
  first: string[]
  last: string[]
}

export type RegionalNamePoolKey =
  | 'arab_north_africa'
  | 'hispanic_latam'
  | 'slavic_balkan'
  | 'africa_francophone'
  | 'africa_anglophone'
  | 'oceania_pacific'
  | 'caribbean_anglophone'
  | 'nordic_european'
  | 'asian_regional'

export const REGIONAL_FALLBACK_POOLS: Record<RegionalNamePoolKey, NamePool> = {
  arab_north_africa: {
    first: ['Youssef', 'Achraf', 'Omar', 'Tariq', 'Karim', 'Zayd', 'Hamza', 'Rami', 'Nabil', 'Sami', 'Ayman', 'Khalid'],
    last: ['Al-Mansoor', 'Benali', 'El-Khoury', 'Haddad', 'Mansouri', 'Al-Harbi', 'Ziani', 'Nasser', 'Farouk', 'Al-Sayed'],
  },
  hispanic_latam: {
    first: ['Mateo', 'Santiago', 'Diego', 'Sebastián', 'Alejandro', 'Carlos', 'Luis', 'Andrés', 'Gabriel', 'Nicolás', 'Tomás', 'Rafael'],
    last: ['Rodríguez', 'González', 'Martínez', 'López', 'García', 'Fernández', 'Ramírez', 'Torres', 'Vargas', 'Castillo', 'Mendoza', 'Rojas'],
  },
  slavic_balkan: {
    first: ['Luka', 'Marko', 'Nikola', 'Ivan', 'Stefan', 'Milan', 'Filip', 'Aleksandar', 'Jakub', 'Tomasz', 'Marek', 'Davor'],
    last: ['Kovačević', 'Petrović', 'Novak', 'Horvat', 'Kowalczyk', 'Popescu', 'Ilić', 'Babić', 'Stojanović', 'Kralj', 'Savić', 'Jurić'],
  },
  africa_francophone: {
    first: ['Moussa', 'Ibrahima', 'Cheikh', 'Sadio', 'Mamadou', 'Ousmane', 'Jean-Marc', 'Yannick', 'Abdoulaye', 'Pape', 'Franck', 'Amadou'],
    last: ['Diallo', 'Traoré', 'Konaté', 'Ndiaye', 'Touré', 'Cissé', 'Camara', 'Bamba', 'Diop', 'Kouyaté', 'Sarr', 'Keïta'],
  },
  africa_anglophone: {
    first: ['Samuel', 'Emmanuel', 'Victor', 'Daniel', 'Joseph', 'Michael', 'John', 'Kenneth', 'Francis', 'Moses', 'Blessing', 'Kelvin'],
    last: ['Okafor', 'Mensah', 'Banda', 'Mwangi', 'Phiri', 'Kamau', 'Dlamini', 'Ndlovu', 'Osei', 'Musa', 'Chikwanda', 'Moyo'],
  },
  oceania_pacific: {
    first: ['Liam', 'Tane', 'Ratu', 'Tevita', 'Josaia', 'Semi', 'Kori', 'Tama', 'Manu', 'Arii', 'Alvin', 'Micah'],
    last: ['Waqa', 'Tui', 'Vuli', 'Koro', 'Nale', 'Tau', 'Pita', 'Maea', 'Rongo', 'Sione', 'Bule', 'Kaltack'],
  },
  caribbean_anglophone: {
    first: ['Andre', 'Kemar', 'Shamar', 'Devon', 'Keron', 'Jevon', 'Tyrese', 'Dwayne', 'Leon', 'Ricardo', 'Omari', 'Raheem'],
    last: ['Campbell', 'Williams', 'Brown', 'Thomas', 'Edwards', 'Reid', 'Clarke', 'Grant', 'Francis', 'Lawrence', 'Joseph', 'Charles'],
  },
  nordic_european: {
    first: ['Lukas', 'Jonas', 'Emil', 'Oliver', 'Tobias', 'Henrik', 'Kasper', 'Mikkel', 'Sander', 'Magnus', 'Noah', 'Felix'],
    last: ['Jensen', 'Nielsen', 'Hansen', 'Lindqvist', 'Berg', 'Bakker', 'Weber', 'Meyer', 'Hoffmann', 'Schmitt', 'Larsen', 'Olsen'],
  },
  asian_regional: {
    first: ['Arjun', 'Rohan', 'Amir', 'Farhan', 'Hafiz', 'Suresh', 'Dinesh', 'Bikash', 'Nurlan', 'Timur', 'Aziz', 'Kiran'],
    last: ['Sharma', 'Patel', 'Rahman', 'Hossain', 'Thapa', 'Gurung', 'Alimov', 'Karimov', 'Perera', 'Fernando', 'Chhetri', 'Khan'],
  },
}

export const COUNTRY_SPECIFIC_NAMES: Record<string, NamePool> = {
  // ===== AFC =====
  Indonesia: {
    first: [
      'Rizky', 'Bagas', 'Pratama', 'Dimas', 'Fajar', 'Evan', 'Witan', 'Egy', 'Marselino', 'Nadeo',
      'Asnawi', 'Ernando', 'Rafael', 'Ivar', 'Jordi', 'Hokky', 'Ramadhan', 'Arkhan', 'Yakob', 'Yance',
      'Stefano', 'Dendy', 'Saddil', 'Fachruddin', 'Ahmad', 'Budi', 'Cahyo', 'Dedi', 'Eko', 'Firman',
      'Galih', 'Hendra', 'Ilham', 'Joko', 'Kurnia', 'Lutfi', 'Malik', 'Naufal', 'Oki', 'Putra',
      'Reza', 'Satria', 'Taufik', 'Wahyu', 'Yusuf', 'Zaki', 'Bayu', 'Guntur', 'Teguh', 'Arif',
    ],
    last: [
      'Ridho', 'Kaffa', 'Arhan', 'Drajad', 'Nugroho', 'Dimas', 'Sulaeman', 'Maulana', 'Ferdinan', 'Argawinata',
      'Mangkualam', 'Sutaryadi', 'Struick', 'Jenner', 'Amat', 'Caraka', 'Sananta', 'Fikri', 'Sayuri', 'Lilipaly',
      'Sulistyawan', 'Ramdani', 'Aryanto', 'Kurniawan', 'Pratama', 'Saputra', 'Wijaya', 'Hidayat', 'Santoso', 'Wibowo',
      'Setiawan', 'Kusuma', 'Permana', 'Hakim', 'Siregar', 'Nasution', 'Tanjung', 'Pangestu', 'Gunawan', 'Hartono',
      'Hermawan', 'Irawan', 'Laksono', 'Mulyadi', 'Purnomo', 'Raharjo', 'Susanto', 'Utomo', 'Yulianto', 'Zulkarnain',
    ],
  },
  Japan: {
    first: [
      'Takumi', 'Takefusa', 'Kaoru', 'Ritsu', 'Daichi', 'Wataru', 'Ko', 'Yuto', 'Hiroki', 'Ao',
      'Ayase', 'Kyogo', 'Junya', 'Keito', 'Zion', 'Ren', 'Haruto', 'Sota', 'Yuma', 'Kaito',
      'Daiki', 'Shota', 'Ryota', 'Kenta', 'Tatsuya', 'Takashi', 'Kenji', 'Makoto', 'Naoki', 'Shinji',
      'Tomoaki', 'Yuji', 'Kazuki', 'Masato', 'Hayato', 'Riku', 'Tsubasa', 'Sho', 'Koki', 'Kota',
    ],
    last: [
      'Minamino', 'Kubo', 'Mitoma', 'Doan', 'Kamada', 'Endo', 'Itakura', 'Nagatomo', 'Ito', 'Tanaka',
      'Ueda', 'Furuhashi', 'Nakamura', 'Suzuki', 'Tomiyasu', 'Sato', 'Takahashi', 'Watanabe', 'Yamamoto', 'Kobayashi',
      'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura', 'Hayashi', 'Shimizu',
      'Yamazaki', 'Mori', 'Abe', 'Ikeda', 'Hashimoto', 'Ishikawa', 'Ogawa', 'Maeda', 'Fujita', 'Okada',
    ],
  },
  'South Korea': {
    first: [
      'Heung-Min', 'Kang-In', 'Min-Jae', 'Hee-Chan', 'Jae-Sung', 'In-Beom', 'Gue-Sung', 'Young-Woo', 'Seung-Ho', 'Jun-Ho',
      'Hyun-Gyu', 'Jin-Su', 'Min-Woo', 'Tae-Hwan', 'Seung-Gyu', 'Hyeon-Woo', 'Ju-Sung', 'Ji-Sung', 'Dong-Jun', 'Won-Sang',
      'Chang-Hoon', 'Sang-Ho', 'Min-Kyu', 'Jeong-Ho', 'Ki-Hun', 'Yong-Hwan', 'Sung-Yueng', 'Ja-Cheol', 'Chung-Yong', 'Doo-Jae',
      'Hyun-Seok', 'Si-Young', 'Jae-Won', 'Tae-Wook', 'Bo-Kyung', 'Seung-Won', 'Hyeok-Kyu', 'Jin-Ho', 'Yu-Min', 'Seok-Hyun',
    ],
    last: [
      'Son', 'Lee', 'Kim', 'Hwang', 'Cho', 'Park', 'Jung', 'Seol', 'Paik', 'Bae',
      'Oh', 'Hong', 'Kang', 'Yoon', 'Jang', 'Lim', 'Han', 'Shin', 'Seo', 'Kwon',
      'Song', 'Ahn', 'Yoo', 'Jeon', 'Ko', 'Moon', 'Yang', 'Baek', 'Heo', 'Nam',
      'Sim', 'Noh', 'Ha', 'Kwak', 'Cha', 'Joo', 'Woo', 'Goo', 'Na', 'Jin',
    ],
  },
  China: {
    first: ['Lei', 'Yuning', 'Linpeng', 'Shihao', 'Xi', 'Haoyang', 'Chenjie', 'Shenglong', 'Zhunyi', 'Junling'],
    last: ['Wu', 'Zhang', 'Wei', 'Jiang', 'Yan', 'Zhu', 'Wang', 'Liu', 'Gao', 'Li'],
  },
  Vietnam: {
    first: ['Quang Hai', 'Tien Linh', 'Hoang Duc', 'Van Hau', 'Cong Phuong', 'Tuan Hai', 'Hung Dung', 'Duy Manh', 'Van Lam', 'Viet Anh'],
    last: ['Nguyen', 'Tran', 'Le', 'Pham', 'Hoang', 'Do', 'Vu', 'Bui', 'Dang', 'Phan'],
  },
  Thailand: {
    first: ['Chanathip', 'Supachok', 'Suphanat', 'Teerasil', 'Theerathon', 'Sarach', 'Pansa', 'Supachai', 'Ekanit', 'Kritsada'],
    last: ['Songkrasin', 'Sarachat', 'Mueanta', 'Dangda', 'Bunmathan', 'Yooyen', 'Hemviboon', 'Chaided', 'Panya', 'Kaman'],
  },
  Malaysia: {
    first: ['Arif Aiman', 'Faisal', 'Safawi', 'Syafiq', 'Akhyar', 'Shahrul', 'Corbin', 'Matthew', 'Stuart', 'Syihan'],
    last: ['Hanapi', 'Halim', 'Rasid', 'Ahmad', 'Rashid', 'Saad', 'Ong', 'Davies', 'Wilkin', 'Hazmi'],
  },
  Philippines: {
    first: ['Neil', 'Kevin', 'Patrick', 'Sandro', 'Amani', 'Stephan', 'Javier', 'OJ', 'Dylan', 'Jesse'],
    last: ['Etheridge', 'Ingreso', 'Reichelt', 'Reyes', 'Aguinaldo', 'Schröck', 'Gayoso', 'Porteria', 'De Bruycker', 'Curran'],
  },
  Singapore: {
    first: ['Ikhsan', 'Ilhan', 'Irfan', 'Hariss', 'Shah', 'Shawal', 'Safuwan', 'Hassan', 'Zulfahmi', 'Song'],
    last: ['Fandi', 'Harun', 'Shahiran', 'Anuar', 'Baharudin', 'Sunny', 'Arifin', 'Ui-Young', 'Noor', 'Hamzah'],
  },
  Australia: {
    first: ['Mathew', 'Harry', 'Jackson', 'Craig', 'Riley', 'Ajdin', 'Aziz', 'Mitchell', 'Nestory', 'Jordan'],
    last: ['Ryan', 'Souttar', 'Irvine', 'Goodwin', 'McGree', 'Hrustic', 'Behich', 'Duke', 'Irankunda', 'Bos'],
  },
  Iran: {
    first: ['Mehdi', 'Sardar', 'Alireza', 'Saman', 'Saeid', 'Milad', 'Shoja', 'Hossein', 'Ramin', 'Mohammad'],
    last: ['Taremi', 'Azmoun', 'Jahanbakhsh', 'Ghoddos', 'Ezatolahi', 'Mohammadi', 'Khalilzadeh', 'Kanaani', 'Rezaeian', 'Mohebi'],
  },
  'Saudi Arabia': {
    first: [
      'Salem', 'Saleh', 'Firas', 'Saud', 'Hassan', 'Ali', 'Mohamed', 'Yasser', 'Nasser', 'Sultan',
      'Fahad', 'Abdullah', 'Abdulrahman', 'Khalid', 'Tariq', 'Nawaf', 'Salman', 'Omar', 'Ibrahim', 'Waleed',
      'Majed', 'Bandar', 'Turki', 'Faisal', 'Saad', 'Riyadh', 'Ziyad', 'Hussain', 'Mansour', 'Rakan',
    ],
    last: [
      'Al-Dawsari', 'Al-Shehri', 'Al-Buraikan', 'Abdulhamid', 'Al-Tambakti', 'Al-Bulaihi', 'Kanno', 'Al-Shahrani', 'Al-Ghannam', 'Al-Aqidi',
      'Al-Faraj', 'Al-Malki', 'Al-Muwallad', 'Al-Qahtani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Otaibi', 'Al-Zahrani', 'Al-Amri', 'Al-Khaibri',
      'Al-Najei', 'Al-Sahlawi', 'Al-Abed', 'Al-Jassim', 'Hawsawi', 'Fallatah', 'Sharahili', 'Madkhali', 'Al-Subaie', 'Al-Rashidi',
    ],
  },
  Qatar: {
    first: ['Akram', 'Almoez', 'Hassan', 'Abdelkarim', 'Boualem', 'Pedro', 'Meshaal', 'Tarek', 'Jassem', 'Yusuf'],
    last: ['Afif', 'Ali', 'Al-Haydos', 'Hassan', 'Khoukhi', 'Miguel', 'Barsham', 'Salman', 'Gaber', 'Abdurisag'],
  },
  Iraq: {
    first: ['Aymen', 'Ali', 'Mohanad', 'Zidane', 'Amir', 'Ibrahim', 'Bashar', 'Jalal', 'Merchas', 'Rebin'],
    last: ['Hussein', 'Jasim', 'Ali', 'Iqbal', 'Al-Ammari', 'Bayesh', 'Resan', 'Hassan', 'Doski', 'Sulaka'],
  },
  Uzbekistan: {
    first: ['Eldor', 'Abbosbek', 'Jaloliddin', 'Otabek', 'Abdukodir', 'Rustam', 'Oston', 'Khojiakbar', 'Utkir', 'Odiljon'],
    last: ['Shomurodov', 'Fayzullaev', 'Masharipov', 'Shukurov', 'Khusanov', 'Ashurmatov', 'Urunov', 'Alijonov', 'Yusupov', 'Xamrobekov'],
  },
  Jordan: {
    first: ['Mousa', 'Yazan', 'Ali', 'Nizar', 'Ehsan', 'Mahmoud', 'Saleh', 'Abdallah', 'Noor', 'Yousef'],
    last: ['Al-Taamari', 'Al-Naimat', 'Olwan', 'Al-Rashdan', 'Haddad', 'Al-Mardi', 'Rateb', 'Nasib', 'Al-Rawabdeh', 'Abulaila'],
  },
  'United Arab Emirates': {
    first: ['Ali', 'Caio', 'Fábio', 'Khalifa', 'Yahya', 'Khalid', 'Sultan', 'Harib', 'Abdulla', 'Majed'],
    last: ['Mabkhout', 'Canedo', 'Lima', 'Al-Hammadi', 'Al-Ghassani', 'Eisa', 'Adil', 'Abdalla', 'Idrees', 'Rashid'],
  },
  India: {
    first: ['Sunil', 'Gurpreet', 'Sandesh', 'Lallianzuala', 'Manvir', 'Anirudh', 'Sahal', 'Brandon', 'Rahul', 'Liston'],
    last: ['Chhetri', 'Sandhu', 'Jhingan', 'Chhangte', 'Singh', 'Thapa', 'Samad', 'Fernandes', 'Bheke', 'Colaco'],
  },

  // ===== UEFA =====
  England: {
    first: [
      'Harry', 'Jude', 'Bukayo', 'Phil', 'Declan', 'Cole', 'Trent', 'Marcus', 'Jack', 'Ollie',
      'Jordan', 'Kyle', 'Mason', 'Luke', 'Ben', 'Oliver', 'George', 'Arthur', 'Noah', 'Charlie',
      'Theo', 'Freddie', 'Alfie', 'Oscar', 'Leo', 'Henry', 'Archie', 'Thomas', 'James', 'William',
      'Samuel', 'Daniel', 'Matthew', 'Liam', 'Ethan', 'Connor', 'Callum', 'Nathan', 'Ryan', 'Lewis',
    ],
    last: [
      'Kane', 'Bellingham', 'Saka', 'Foden', 'Rice', 'Palmer', 'Rashford', 'Grealish', 'Watkins', 'Pickford',
      'Walker', 'Mount', 'Shaw', 'White', 'Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson',
      'Davies', 'Evans', 'Thomas', 'Johnson', 'Roberts', 'Robinson', 'Wright', 'Thompson', 'Hall', 'Green',
      'Clarke', 'Harris', 'Wood', 'Martin', 'Jackson', 'Cooper', 'King', 'Baker', 'Ward', 'Turner',
    ],
  },
  Scotland: {
    first: ['Andrew', 'Scott', 'John', 'Callum', 'Kieran', 'Billy', 'Che', 'Lyndon', 'Ryan', 'Aaron'],
    last: ['Robertson', 'McTominay', 'McGinn', 'McGregor', 'Tierney', 'Gilmour', 'Adams', 'Dykes', 'Christie', 'Hickey'],
  },
  Wales: {
    first: ['Gareth', 'Aaron', 'Ben', 'Brennan', 'Daniel', 'Ethan', 'Harry', 'Neco', 'Kieffer', 'Connor'],
    last: ['Davies', 'Ramsey', 'Wilson', 'Johnson', 'James', 'Ampadu', 'Williams', 'Moore', 'Roberts', 'Rodon'],
  },
  'Northern Ireland': {
    first: ['Jonny', 'Conor', 'Shea', 'Trai', 'Dan', 'Paddy', 'Jamal', 'Josh', 'Isaac', 'Bailey'],
    last: ['Evans', 'Bradley', 'Charles', 'Hume', 'Ballard', 'McNair', 'Lewis', 'Magennis', 'Price', 'Peacock-Farrell'],
  },
  'Republic of Ireland': {
    first: ['Evan', 'Seamus', 'Nathan', 'Josh', 'Chiedozie', 'Adam', 'Caoimhín', 'Dara', 'Jason', 'Troy'],
    last: ['Ferguson', 'Coleman', 'Collins', 'Cullen', 'Ogbene', 'Idah', 'Kelleher', 'O\'Shea', 'Knight', 'Parrott'],
  },
  Spain: {
    first: [
      'Alejandro', 'Carlos', 'Javier', 'Pablo', 'Sergio', 'Álvaro', 'Diego', 'Adrián', 'Mikel', 'Unai',
      'Hugo', 'Martín', 'Lucas', 'Mateo', 'Leo', 'Daniel', 'Marco', 'Iker', 'Aitor', 'Óscar',
      'Raúl', 'Iván', 'Rubén', 'David', 'Jorge', 'Marcos', 'Gonzalo', 'Víctor', 'Guillermo', 'Enrique',
      'Fernando', 'Alberto', 'Mario', 'Rodrigo', 'Pau', 'Marc', 'Oriol', 'Arnau', 'Gorka', 'Iñigo',
      'Borja', 'Saúl', 'César', 'Ángel', 'Tomás',
    ],
    last: [
      'García', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Rodríguez', 'Gómez', 'Díaz', 'Fernández', 'González',
      'Ruiz', 'Hernández', 'Jiménez', 'Moreno', 'Álvarez', 'Muñoz', 'Romero', 'Alonso', 'Gutiérrez', 'Navarro',
      'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Ramírez', 'Serrano', 'Blanco', 'Molina', 'Morales',
      'Suárez', 'Ortega', 'Delgado', 'Castro', 'Ortiz', 'Rubio', 'Marín', 'Sanz', 'Núñez', 'Iglesias',
      'Medina', 'Cortés', 'Castillo', 'Garrido', 'Santos',
    ],
  },
  Italy: {
    first: [
      'Lorenzo', 'Matteo', 'Luca', 'Alessandro', 'Marco', 'Federico', 'Davide', 'Simone', 'Nicolò', 'Gianluigi',
      'Giacomo', 'Andrea', 'Francesco', 'Leonardo', 'Tommaso', 'Gabriele', 'Riccardo', 'Edoardo', 'Filippo', 'Pietro',
      'Giovanni', 'Antonio', 'Stefano', 'Daniele', 'Michele', 'Roberto', 'Emanuele', 'Mattia', 'Samuele', 'Christian',
      'Alessio', 'Alberto', 'Claudio', 'Enrico', 'Salvatore', 'Vincenzo', 'Fabio', 'Paolo', 'Nicola', 'Raffaele',
    ],
    last: [
      'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco',
      'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti',
      'Barbieri', 'Fontana', 'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone',
      'Longo', 'Gentile', 'Martinelli', 'Vitale', 'Lombardo', 'Serra', 'Coppola', 'De Santis', 'D\'Angelo', 'Marchetti',
    ],
  },
  France: {
    first: [
      'Lucas', 'Hugo', 'Antoine', 'Théo', 'Jules', 'Raphaël', 'Mathis', 'Clément', 'Aurélien', 'Eduardo',
      'William', 'Louis', 'Gabriel', 'Léo', 'Arthur', 'Noah', 'Adam', 'Paul', 'Nathan', 'Enzo',
      'Maxime', 'Alexandre', 'Julien', 'Romain', 'Thomas', 'Nicolas', 'Benjamin', 'Baptiste', 'Valentin', 'Quentin',
      'Adrien', 'Florian', 'Guillaume', 'Sébastien', 'Damien', 'Moussa', 'Ibrahima', 'Yanis', 'Rayan', 'Kévin',
    ],
    last: [
      'Martin', 'Dubois', 'Bernard', 'Thomas', 'Robert', 'Richard', 'Petit', 'Moreau', 'Durand', 'Laurent',
      'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Roux', 'David', 'Bertrand', 'Morel', 'Fournier', 'Girard',
      'Bonnet', 'Dupont', 'Lambert', 'Fontaine', 'Rousseau', 'Vincent', 'Muller', 'Lefèvre', 'Faure', 'André',
      'Mercier', 'Blanc', 'Guérin', 'Boyer', 'Garnier', 'Chevalier', 'François', 'Legrand', 'Gauthier', 'Perrin',
    ],
  },
  Germany: {
    first: [
      'Florian', 'Jamal', 'Kai', 'Joshua', 'Leon', 'Julian', 'Lukas', 'Niklas', 'Timo', 'Jonas',
      'Nico', 'Marc', 'Felix', 'Maximilian', 'Paul', 'Ben', 'Noah', 'Elias', 'Finn', 'Moritz',
      'Tim', 'Jan', 'Tobias', 'Sebastian', 'Fabian', 'Philipp', 'Matthias', 'Stefan', 'Daniel', 'David',
      'Kevin', 'Dennis', 'Patrick', 'Christian', 'Johannes', 'Simon', 'Bastian', 'Robin', 'Marvin', 'Jakob',
    ],
    last: [
      'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann',
      'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Schwarz', 'Zimmermann',
      'Braun', 'Krüger', 'Hofmann', 'Hartmann', 'Lange', 'Schmitt', 'Werner', 'Schmitz', 'Krause', 'Meier',
      'Lehmann', 'Schmid', 'Schulze', 'Maier', 'Köhler', 'Herrmann', 'König', 'Walter', 'Mayer', 'Huber',
    ],
  },
  Portugal: {
    first: [
      'Diogo', 'Tiago', 'Rúben', 'João', 'Bruno', 'Gonçalo', 'Bernardo', 'Pedro', 'Rafael', 'Nuno',
      'António', 'Francisco', 'Duarte', 'Afonso', 'Tomás', 'Miguel', 'Rodrigo', 'Martim', 'André', 'Filipe',
      'Ricardo', 'Henrique', 'Sérgio', 'Vasco', 'Mateus', 'Guilherme', 'Lourenço', 'Daniel', 'Alexandre', 'Hugo',
    ],
    last: [
      'Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins', 'Fernandes', 'Gonçalves',
      'Gomes', 'Lopes', 'Marques', 'Alves', 'Almeida', 'Ribeiro', 'Pinto', 'Carvalho', 'Teixeira', 'Moreira',
      'Correia', 'Mendes', 'Nunes', 'Soares', 'Vieira', 'Monteiro', 'Cardoso', 'Rocha', 'Raposo', 'Neves',
    ],
  },
  Netherlands: {
    first: [
      'Daan', 'Sem', 'Bram', 'Lars', 'Cody', 'Matthijs', 'Jurriën', 'Luuk', 'Noah', 'Finn',
      'Lucas', 'Levi', 'Milan', 'Mees', 'Jesse', 'Thijs', 'Stijn', 'Sven', 'Ruben', 'Thomas',
      'Tim', 'Bas', 'Koen', 'Jeroen', 'Wouter', 'Pieter', 'Joost', 'Niels', 'Rick', 'Kevin',
      'Dylan', 'Guus', 'Teun', 'Timo', 'Gijs', 'Mats', 'Sander', 'Floris', 'Casper', 'Quinten',
    ],
    last: [
      'De Jong', 'Van Dijk', 'De Vries', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Meijer', 'De Boer', 'Mulder',
      'De Groot', 'Bos', 'Vos', 'Peters', 'Hendriks', 'Van Leeuwen', 'Dekker', 'Brouwer', 'De Wit', 'Dijkstra',
      'Smits', 'De Graaf', 'Van der Meer', 'Van der Linden', 'Kok', 'Jacobs', 'De Haan', 'Vermeulen', 'Van den Berg', 'Van der Berg',
      'Schouten', 'Van der Velden', 'Koster', 'Hoekstra', 'Maas', 'Verhoeven', 'Van der Horst', 'Kuijpers', 'Kramer', 'Prins',
    ],
  },
  Belgium: {
    first: ['Kevin', 'Romelu', 'Jeremy', 'Amadou', 'Youri', 'Leandro', 'Arthur', 'Loïs', 'Koen', 'Charles'],
    last: ['De Bruyne', 'Lukaku', 'Doku', 'Onana', 'Tielemans', 'Trossard', 'Theate', 'Openda', 'Casteels', 'De Ketelaere'],
  },
  Croatia: {
    first: ['Luka', 'Mateo', 'Marcelo', 'Joško', 'Ivan', 'Andrej', 'Dominik', 'Lovro', 'Mario', 'Bruno'],
    last: ['Modrić', 'Kovačić', 'Brozović', 'Gvardiol', 'Perišić', 'Kramarić', 'Livaković', 'Majer', 'Pašalić', 'Petković'],
  },
  Serbia: {
    first: ['Dušan', 'Aleksandar', 'Sergej', 'Nikola', 'Luka', 'Strahinja', 'Filip', 'Saša', 'Predrag', 'Vanja'],
    last: ['Vlahović', 'Mitrović', 'Milinković-Savić', 'Milenković', 'Jović', 'Pavlović', 'Kostić', 'Lukić', 'Rajković', 'Tadić'],
  },
  Poland: {
    first: ['Robert', 'Piotr', 'Wojciech', 'Jakub', 'Sebastian', 'Jan', 'Karol', 'Nicola', 'Przemysław', 'Kacper'],
    last: ['Lewandowski', 'Zieliński', 'Szczęsny', 'Kiwior', 'Szymański', 'Bednarek', 'Świderski', 'Zalewski', 'Frankowski', 'Urbański'],
  },
  Switzerland: {
    first: ['Granit', 'Manuel', 'Yann', 'Breel', 'Ruben', 'Dan', 'Fabian', 'Remo', 'Denis', 'Gregor'],
    last: ['Xhaka', 'Akanji', 'Sommer', 'Embolo', 'Vargas', 'Ndoye', 'Schär', 'Freuler', 'Zakaria', 'Kobel'],
  },
  Austria: {
    first: ['David', 'Marcel', 'Konrad', 'Christoph', 'Marko', 'Michael', 'Nicolas', 'Philipp', 'Patrick', 'Stefan'],
    last: ['Alaba', 'Sabitzer', 'Laimer', 'Baumgartner', 'Arnautović', 'Gregoritsch', 'Seiwald', 'Lienhart', 'Wimmer', 'Posch'],
  },
  Denmark: {
    first: ['Christian', 'Rasmus', 'Pierre-Emile', 'Andreas', 'Joachim', 'Kasper', 'Morten', 'Mikkel', 'Jonas', 'Joakim'],
    last: ['Eriksen', 'Højlund', 'Højbjerg', 'Christensen', 'Andersen', 'Schmeichel', 'Hjulmand', 'Damsgaard', 'Wind', 'Mæhle'],
  },
  Sweden: {
    first: ['Alexander', 'Viktor', 'Dejan', 'Emil', 'Victor', 'Anthony', 'Lucas', 'Hugo', 'Robin', 'Mattias'],
    last: ['Isak', 'Gyökeres', 'Kulusevski', 'Forsberg', 'Lindelöf', 'Elanga', 'Bergvall', 'Larsson', 'Olsen', 'Svanberg'],
  },
  Norway: {
    first: ['Erling', 'Martin', 'Alexander', 'Sander', 'Oscar', 'Julian', 'Leo', 'Kristoffer', 'Antonio', 'Patrick'],
    last: ['Haaland', 'Ødegaard', 'Sørloth', 'Berge', 'Bobb', 'Ryerson', 'Østigård', 'Ajer', 'Nusa', 'Berg'],
  },
  Iceland: {
    first: ['Albert', 'Gylfi', 'Hákon', 'Orri', 'Jóhann', 'Sverrir', 'Victor', 'Arnór', 'Ísak', 'Elías'],
    last: ['Guðmundsson', 'Sigurðsson', 'Haraldsson', 'Óskarsson', 'Ingason', 'Pálsson', 'Traustason', 'Jóhannesson', 'Ólafsson', 'Magnússon'],
  },
  Turkey: {
    first: ['Hakan', 'Arda', 'Kenan', 'Kerem', 'Orkun', 'Barış', 'Ferdi', 'Merih', 'Mert', 'İrfan Can'],
    last: ['Çalhanoğlu', 'Güler', 'Yıldız', 'Aktürkoğlu', 'Kökçü', 'Yılmaz', 'Kadıoğlu', 'Demiral', 'Müldür', 'Kahveci'],
  },
  Ukraine: {
    first: ['Artem', 'Mykhailo', 'Oleksandr', 'Heorhiy', 'Viktor', 'Illya', 'Vitaliy', 'Andriy', 'Taras', 'Roman'],
    last: ['Dovbyk', 'Mudryk', 'Zinchenko', 'Sudakov', 'Tsygankov', 'Zabarnyi', 'Mykolenko', 'Lunin', 'Stepanenko', 'Yaremchuk'],
  },
  Czechia: {
    first: ['Patrik', 'Tomáš', 'Lukáš', 'Vladimír', 'Adam', 'Antonín', 'Ladislav', 'Matěj', 'Jindřich', 'Ondřej'],
    last: ['Schick', 'Souček', 'Provod', 'Coufal', 'Hložek', 'Barák', 'Krejčí', 'Jurásek', 'Staněk', 'Lingr'],
  },
  Greece: {
    first: ['Vangelis', 'Fotis', 'Kostas', 'Tasos', 'Konstantinos', 'Odysseas', 'Christos', 'Dimitris', 'Petros', 'Pantelis'],
    last: ['Pavlidis', 'Ioannidis', 'Tsimikas', 'Bakasetas', 'Mavropanos', 'Vlachodimos', 'Tzolis', 'Pelkas', 'Mantalos', 'Hatzidiakos'],
  },
  Romania: {
    first: ['Nicolae', 'Radu', 'Dennis', 'Valentin', 'Răzvan', 'Marius', 'Florin', 'Andrei', 'Ianis', 'Denis'],
    last: ['Stanciu', 'Drăgușin', 'Man', 'Mihăilă', 'Marin', 'Niță', 'Rațiu', 'Hagi', 'Drăguș', 'Burcă'],
  },
  Hungary: {
    first: ['Dominik', 'Roland', 'Barnabás', 'Milos', 'Willi', 'Péter', 'Attila', 'András', 'Ádám', 'Dániel'],
    last: ['Szoboszlai', 'Sallai', 'Varga', 'Kerkez', 'Orbán', 'Gulácsi', 'Szalai', 'Schäfer', 'Nagy', 'Gazdag'],
  },
  Russia: {
    first: ['Aleksandr', 'Aleksei', 'Fyodor', 'Ivan', 'Matvei', 'Dmitri', 'Igor', 'Maksim', 'Sergei', 'Daniil'],
    last: ['Golovin', 'Miranchuk', 'Chalov', 'Oblyakov', 'Safonov', 'Barinov', 'Diveyev', 'Glushenkov', 'Pinyaev', 'Fomin'],
  },

  // ===== CONMEBOL =====
  Brazil: {
    first: [
      'Gabriel', 'Lucas', 'Matheus', 'Rafael', 'Thiago', 'Bruno', 'Gustavo', 'Felipe', 'Danilo', 'Pedro',
      'João', 'Guilherme', 'Vitor', 'Caio', 'Igor', 'Murilo', 'Henrique', 'Leonardo', 'Rodrigo', 'Eduardo',
      'Daniel', 'Diego', 'Marcelo', 'André', 'Leandro', 'Renan', 'Vinícius', 'Arthur', 'Bernardo', 'Heitor',
      'Samuel', 'Cauã', 'Enzo', 'Luan', 'Yuri', 'Breno', 'Ruan', 'Kaio', 'Pablo', 'Douglas',
    ],
    last: [
      'Silva', 'Santos', 'Oliveira', 'Costa', 'Pereira', 'Souza', 'Alves', 'Ferreira', 'Rodrigues', 'Lima',
      'Gomes', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes', 'Soares', 'Fernandes', 'Vieira', 'Barbosa',
      'Rocha', 'Dias', 'Nascimento', 'Andrade', 'Moreira', 'Nunes', 'Mendes', 'Freitas', 'Cardoso', 'Ramos',
      'Teixeira', 'Moura', 'Araújo', 'Cavalcanti', 'Campos', 'Castro', 'Monteiro', 'Machado', 'Nogueira', 'Correia',
    ],
  },
  Argentina: {
    first: [
      'Mateo', 'Santiago', 'Julián', 'Lautaro', 'Enzo', 'Nicolás', 'Agustín', 'Tomás', 'Alexis', 'Rodrigo',
      'Emiliano', 'Cristian', 'Benjamín', 'Bautista', 'Joaquín', 'Valentín', 'Thiago', 'Lucas', 'Franco', 'Facundo',
      'Gonzalo', 'Federico', 'Leandro', 'Maximiliano', 'Ignacio', 'Matías', 'Ezequiel', 'Luciano', 'Ramiro', 'Nahuel',
      'Patricio', 'Gastón', 'Sebastián', 'Martín', 'Juan', 'Marcos', 'Bruno', 'Damián', 'Hernán', 'Germán',
    ],
    last: [
      'Fernández', 'González', 'Rodríguez', 'Gómez', 'López', 'Díaz', 'Romero', 'Torres', 'Álvarez', 'Martínez',
      'Pérez', 'García', 'Sánchez', 'Sosa', 'Ruiz', 'Benítez', 'Flores', 'Acosta', 'Medina', 'Herrera',
      'Suárez', 'Aguirre', 'Giménez', 'Gutiérrez', 'Pereyra', 'Rojas', 'Molina', 'Castro', 'Ortiz', 'Silva',
      'Núñez', 'Luna', 'Juárez', 'Cabrera', 'Ríos', 'Ferreyra', 'Domínguez', 'Morales', 'Vega', 'Moreno',
    ],
  },
  Uruguay: {
    first: ['Federico', 'Rodrigo', 'Darwin', 'Mateo', 'Santiago', 'Nicolás', 'Lucas', 'Sebastián', 'Manuel', 'Ronald'],
    last: ['Valverde', 'Bentancur', 'Núñez', 'Suárez', 'Giménez', 'Araújo', 'Rodríguez', 'Pereira', 'Ugarte', 'Olivera'],
  },
  Colombia: {
    first: ['Mateo', 'Santiago', 'Luis', 'Carlos', 'Juan', 'Andrés', 'Daniel', 'Sebastián', 'James', 'Richard'],
    last: ['Rodríguez', 'Gómez', 'Martínez', 'López', 'García', 'Díaz', 'Zapata', 'Mina', 'Ríos', 'Muñoz'],
  },
  Chile: {
    first: ['Alexis', 'Arturo', 'Eduardo', 'Ben', 'Darío', 'Gabriel', 'Paulo', 'Guillermo', 'Erick', 'Rodrigo'],
    last: ['Sánchez', 'Vidal', 'Vargas', 'Osorio', 'Suazo', 'Díaz', 'Maripán', 'Pulgar', 'Echeverría', 'Cortés'],
  },
  Ecuador: {
    first: ['Moisés', 'Piero', 'Enner', 'Pervis', 'Gonzalo', 'Kendry', 'Willian', 'Ángelo', 'Alan', 'Félix'],
    last: ['Caicedo', 'Hincapié', 'Valencia', 'Estupiñán', 'Plata', 'Páez', 'Pacho', 'Preciado', 'Franco', 'Torres'],
  },
  Peru: {
    first: ['Gianluca', 'Paolo', 'Pedro', 'Luis', 'Renato', 'Sergio', 'Marcos', 'Alexander', 'Piero', 'Bryan'],
    last: ['Lapadula', 'Guerrero', 'Gallese', 'Advíncula', 'Tapia', 'Peña', 'López', 'Callens', 'Quispe', 'Reyna'],
  },
  Paraguay: {
    first: ['Miguel', 'Julio', 'Gustavo', 'Omar', 'Ramón', 'Mathías', 'Diego', 'Andrés', 'Antonio', 'Carlos'],
    last: ['Almirón', 'Enciso', 'Gómez', 'Alderete', 'Sosa', 'Villasanti', 'Bobadilla', 'Cubas', 'Sanabria', 'Coronel'],
  },
  Venezuela: {
    first: ['Salomón', 'Yeferson', 'Yangel', 'Jon', 'Jefferson', 'Nahuel', 'José', 'Telasco', 'Rafael', 'Darwin'],
    last: ['Rondón', 'Soteldo', 'Herrera', 'Aramburu', 'Savarino', 'Ferraresi', 'Martínez', 'Segovia', 'Romo', 'Machís'],
  },
  Bolivia: {
    first: ['Marcelo', 'Ramiro', 'Miguel', 'Roberto', 'Gabriel', 'Carmelo', 'Boris', 'Guillermo', 'Héctor', 'Lucas'],
    last: ['Martins', 'Vaca', 'Terceros', 'Fernández', 'Villamil', 'Algarañaz', 'Céspedes', 'Viscarra', 'Cuéllar', 'Chávez'],
  },

  // ===== CONCACAF =====
  'United States': {
    first: ['Christian', 'Weston', 'Tyler', 'Gio', 'Folarin', 'Antonee', 'Sergiño', 'Yunus', 'Tim', 'Matt'],
    last: ['Pulisic', 'McKennie', 'Adams', 'Reyna', 'Balogun', 'Robinson', 'Dest', 'Musah', 'Weah', 'Turner'],
  },
  Mexico: {
    first: ['Santiago', 'Edson', 'Hirving', 'Johan', 'César', 'Orbelín', 'Luis', 'Guillermo', 'Julián', 'Raúl'],
    last: ['Giménez', 'Álvarez', 'Lozano', 'Vásquez', 'Montes', 'Pineda', 'Chávez', 'Ochoa', 'Quiñones', 'Jiménez'],
  },
  Canada: {
    first: ['Alphonso', 'Jonathan', 'Stephen', 'Cyle', 'Tajon', 'Alistair', 'Moïse', 'Ismaël', 'Maxime', 'Liam'],
    last: ['Davies', 'David', 'Eustáquio', 'Larin', 'Buchanan', 'Johnston', 'Bombito', 'Koné', 'Crépeau', 'Millar'],
  },
  'Costa Rica': {
    first: ['Keylor', 'Manfred', 'Joel', 'Francisco', 'Julio', 'Brandon', 'Warren', 'Josimar', 'Orlando', 'Patrick'],
    last: ['Navas', 'Ugalde', 'Campbell', 'Calvo', 'Cascante', 'Aguilera', 'Madrigal', 'Alcócer', 'Galo', 'Sequeira'],
  },
  Panama: {
    first: ['Adalberto', 'José', 'Michael', 'Ismael', 'Édgar', 'Fidel', 'César', 'Orlando', 'Aníbal', 'Yoel'],
    last: ['Carrasquilla', 'Fajardo', 'Murillo', 'Díaz', 'Bárcenas', 'Escobar', 'Blackman', 'Mosquera', 'Godoy', 'Rodríguez'],
  },
  Jamaica: {
    first: ['Leon', 'Michail', 'Demarai', 'Bobby', 'Ethan', 'Andre', 'Shamar', 'Di\'Shon', 'Joel', 'Kasey'],
    last: ['Bailey', 'Antonio', 'Gray', 'De Cordova-Reid', 'Pinnock', 'Blake', 'Nicholson', 'Bernard', 'Latibeaudiere', 'Palmer'],
  },
  Honduras: {
    first: ['Alberth', 'Anthony', 'Luis', 'Romell', 'Deiby', 'Kervin', 'Edwin', 'Edrick', 'Andy', 'Jorge'],
    last: ['Elis', 'Lozano', 'Palma', 'Quioto', 'Flores', 'Arriaga', 'Rodríguez', 'Menjívar', 'Najar', 'Álvarez'],
  },

  // ===== CAF =====
  Morocco: {
    first: [
      'Achraf', 'Youssef', 'Hakim', 'Sofyan', 'Nayef', 'Noussair', 'Yassine', 'Azzedine', 'Bilal', 'Amine',
      'Mehdi', 'Karim', 'Tariq', 'Hamza', 'Walid', 'Zakaria', 'Anass', 'Ismaël', 'Ilias', 'Oussama',
      'Ayoub', 'Soufiane', 'Nabil', 'Rachid', 'Khalid', 'Omar', 'Adil', 'Mounir', 'Marouane', 'Chadi',
    ],
    last: [
      'Hakimi', 'En-Nesyri', 'Ziyech', 'Amrabat', 'Aguerd', 'Mazraoui', 'Bounou', 'Ounahi', 'El Khannouss', 'Benali',
      'El Kaabi', 'Rahimi', 'Boufal', 'Harit', 'Saïss', 'Dari', 'Attiyat Allah', 'El Haddadi', 'Tissoudali', 'Aboukhlal',
      'Chibi', 'Amallah', 'El Azzouzi', 'Richardson', 'Kechta', 'Bouchouari', 'El Ouahdi', 'Ezzalzouli', 'Ben Seghir', 'Akhlouf',
    ],
  },
  Egypt: {
    first: ['Mohamed', 'Omar', 'Mahmoud', 'Mostafa', 'Ahmed', 'Marwan', 'Hamdy', 'Emam', 'Zizo', 'Tarek'],
    last: ['Salah', 'Marmoush', 'Trézéguet', 'Mohamed', 'Hegazi', 'Attia', 'Fathi', 'Ashour', 'El-Shenawy', 'Hamed'],
  },
  Algeria: {
    first: ['Riyad', 'Ismaël', 'Ramy', 'Amine', 'Yacine', 'Baghdad', 'Houssem', 'Youcef', 'Aïssa', 'Rayan'],
    last: ['Mahrez', 'Bennacer', 'Bensebaini', 'Gouiri', 'Brahimi', 'Bounedjah', 'Aouar', 'Atal', 'Mandi', 'Aït-Nouri'],
  },
  Tunisia: {
    first: ['Ellyes', 'Youssef', 'Aïssa', 'Hannibal', 'Montassar', 'Ali', 'Mohamed', 'Seifeddine', 'Aymen', 'Elias'],
    last: ['Skhiri', 'Msakni', 'Laïdouni', 'Mejbri', 'Talbi', 'Abdi', 'Ben Romdhane', 'Jaziri', 'Dahmen', 'Achouri'],
  },
  Senegal: {
    first: ['Sadio', 'Kalidou', 'Pape', 'Ismaïla', 'Nicolas', 'Idrissa', 'Edouard', 'Moussa', 'Habib', 'Iliman'],
    last: ['Mané', 'Koulibaly', 'Sarr', 'Jackson', 'Gueye', 'Mendy', 'Niakhaté', 'Diallo', 'Ndiaye', 'Camara'],
  },
  Nigeria: {
    first: ['Victor', 'Ademola', 'Alex', 'Wilfred', 'Samuel', 'Calvin', 'Ola', 'Frank', 'Stanley', 'Kelechi'],
    last: ['Osimhen', 'Lookman', 'Iwobi', 'Ndidi', 'Chukwueze', 'Bassey', 'Aina', 'Onyeka', 'Nwabali', 'Iheanacho'],
  },
  'Ivory Coast': {
    first: ['Sébastien', 'Franck', 'Nicolas', 'Simon', 'Evan', 'Seko', 'Oumar', 'Wilfried', 'Odilon', 'Yahia'],
    last: ['Haller', 'Kessié', 'Pépé', 'Adingra', 'Ndicka', 'Fofana', 'Diakité', 'Singo', 'Kossounou', 'Bamba'],
  },
  Cameroon: {
    first: ['André', 'Bryan', 'Vincent', 'Frank', 'Carlos', 'Nouhou', 'Jean-Charles', 'Georges-Kévin', 'Christopher', 'Moumi'],
    last: ['Onana', 'Mbeumo', 'Aboubakar', 'Anguissa', 'Baleba', 'Tolo', 'Castelletto', 'Nkoudou', 'Wooh', 'Ngamaleu'],
  },
  Ghana: {
    first: ['Mohammed', 'Thomas', 'Iñaki', 'Jordan', 'Antoine', 'Tariq', 'Abdul', 'Alexander', 'Lawrence', 'Ernest'],
    last: ['Kudus', 'Partey', 'Williams', 'Ayew', 'Semenyo', 'Lamptey', 'Fatawu', 'Djiku', 'Ati-Zigi', 'Nuamah'],
  },
  Mali: {
    first: ['Yves', 'Amadou', 'Sekou', 'El Bilal', 'Mohamed', 'Hamari', 'Sikou', 'Lassine', 'Kamory', 'Djigui'],
    last: ['Bissouma', 'Haidara', 'Koïta', 'Touré', 'Camara', 'Traoré', 'Niakaté', 'Sinayoko', 'Doumbia', 'Diarra'],
  },
  'South Africa': {
    first: ['Percy', 'Ronwen', 'Teboho', 'Themba', 'Lyle', 'Evidence', 'Aubrey', 'Khuliso', 'Mothobi', 'Oswin'],
    last: ['Tau', 'Williams', 'Mokoena', 'Zwane', 'Foster', 'Makgopa', 'Modiba', 'Mudau', 'Mvala', 'Appollis'],
  },
  'DR Congo': {
    first: ['Yoane', 'Chancel', 'Cédric', 'Samuel', 'Arthur', 'Charles', 'Gael', 'Silas', 'Lionel', 'Théo'],
    last: ['Wissa', 'Mbemba', 'Bakambu', 'Moutoussamy', 'Masuaku', 'Pickel', 'Kakuta', 'Katompa', 'Mpasi', 'Bongonda'],
  },

  // ===== OFC =====
  'New Zealand': {
    first: ['Chris', 'Liberato', 'Matthew', 'Marko', 'Sarpreet', 'Joe', 'Callum', 'Elijah', 'Max', 'Kosta'],
    last: ['Wood', 'Cacace', 'Garbett', 'Stamenić', 'Singh', 'Bell', 'McCowatt', 'Just', 'Crocombe', 'Barbarouses'],
  },
  Fiji: {
    first: ['Roy', 'Setareki', 'Tevita', 'Nabil', 'Sairusi', 'Akuila', 'Filipe', 'Thomas', 'epeli', 'Christopher'],
    last: ['Krishna', 'Hughes', 'Waranaivalu', 'Begg', 'Nalaubu', 'Mateisuva', 'Baravilala', 'Dunn', 'Lesau', 'Wasasala'],
  },
  Tahiti: {
    first: ['Teaonui', 'Tauhiti', 'Heimano', 'Matéo', 'Roonui', 'Tamatoa', 'Viritua', 'Teva', 'Eddy', 'Manuarii'],
    last: ['Tehau', 'Keck', 'Bourebare', 'Degrumelle', 'Tinirauarii', 'Tetauira', 'Tiatia', 'Lossec', 'Kaspard', 'Shan'],
  },
  'Papua New Guinea': {
    first: ['Tommy', 'Raymond', 'Alwin', 'Ati', 'Daniel', 'Emmanuel', 'Kolu', 'Ronald', 'Oberth', 'Joshua'],
    last: ['Semmy', 'Gunemba', 'Komolong', 'Kepo', 'Joe', 'Simon', 'Kepo', 'Warisan', 'Simon', 'Talau'],
  },
}

// Normalize ISO codes, FIFA codes, and localized/English names to canonical lookup keys
const ALIAS_TO_CANONICAL: Record<string, string> = {
  // Playable + major aliases
  indonesia: 'Indonesia', idn: 'Indonesia', id: 'Indonesia',
  japan: 'Japan', jepang: 'Japan', jpn: 'Japan', jp: 'Japan',
  'south korea': 'South Korea', 'korea selatan': 'South Korea', kor: 'South Korea', kr: 'South Korea',
  china: 'China', tiongkok: 'China', chn: 'China', cn: 'China',
  vietnam: 'Vietnam', vie: 'Vietnam', vn: 'Vietnam',
  thailand: 'Thailand', tha: 'Thailand', th: 'Thailand',
  malaysia: 'Malaysia', mas: 'Malaysia', my: 'Malaysia',
  philippines: 'Philippines', filipina: 'Philippines', phi: 'Philippines', ph: 'Philippines',
  singapore: 'Singapore', singapura: 'Singapore', sin: 'Singapore', sg: 'Singapore',
  australia: 'Australia', aus: 'Australia', au: 'Australia',
  iran: 'Iran', irn: 'Iran', ir: 'Iran',
  'saudi arabia': 'Saudi Arabia', 'arab saudi': 'Saudi Arabia', ksa: 'Saudi Arabia', sa: 'Saudi Arabia',
  qatar: 'Qatar', qat: 'Qatar', qa: 'Qatar',
  iraq: 'Iraq', irak: 'Iraq', irq: 'Iraq', iq: 'Iraq',
  uzbekistan: 'Uzbekistan', uzb: 'Uzbekistan', uz: 'Uzbekistan',
  jordan: 'Jordan', yordania: 'Jordan', jor: 'Jordan', jo: 'Jordan',
  'united arab emirates': 'United Arab Emirates', 'uni emirat arab': 'United Arab Emirates', uea: 'United Arab Emirates', uae: 'United Arab Emirates', ae: 'United Arab Emirates',
  india: 'India', ind: 'India', in: 'India',

  england: 'England', inggris: 'England', eng: 'England', 'gb-eng': 'England',
  scotland: 'Scotland', skotlandia: 'Scotland', sco: 'Scotland', 'gb-sct': 'Scotland',
  wales: 'Wales', wal: 'Wales', 'gb-wls': 'Wales',
  'northern ireland': 'Northern Ireland', 'irlandia utara': 'Northern Ireland', nir: 'Northern Ireland', 'gb-nir': 'Northern Ireland',
  'republic of ireland': 'Republic of Ireland', 'republik irlandia': 'Republic of Ireland', irl: 'Republic of Ireland', ie: 'Republic of Ireland',
  spain: 'Spain', spanyol: 'Spain', esp: 'Spain', es: 'Spain',
  italy: 'Italy', italia: 'Italy', ita: 'Italy', it: 'Italy',
  france: 'France', prancis: 'France', fra: 'France', fr: 'France',
  germany: 'Germany', jerman: 'Germany', ger: 'Germany', de: 'Germany', deu: 'Germany',
  portugal: 'Portugal', por: 'Portugal', pt: 'Portugal',
  netherlands: 'Netherlands', belanda: 'Netherlands', ned: 'Netherlands', nl: 'Netherlands',
  belgium: 'Belgium', belgia: 'Belgium', bel: 'Belgium', be: 'Belgium',
  croatia: 'Croatia', kroasia: 'Croatia', cro: 'Croatia', hr: 'Croatia',
  serbia: 'Serbia', srb: 'Serbia', rs: 'Serbia',
  poland: 'Poland', polandia: 'Poland', pol: 'Poland', pl: 'Poland',
  switzerland: 'Switzerland', swiss: 'Switzerland', sui: 'Switzerland', ch: 'Switzerland',
  austria: 'Austria', aut: 'Austria', at: 'Austria',
  denmark: 'Denmark', den: 'Denmark', dk: 'Denmark',
  sweden: 'Sweden', swedia: 'Sweden', swe: 'Sweden', se: 'Sweden',
  norway: 'Norway', norwegia: 'Norway', nor: 'Norway', no: 'Norway',
  iceland: 'Iceland', islandia: 'Iceland', isl: 'Iceland', is: 'Iceland',
  turkey: 'Turkey', turki: 'Turkey', tur: 'Turkey', tr: 'Turkey',
  ukraine: 'Ukraine', ukraina: 'Ukraine', ukr: 'Ukraine', ua: 'Ukraine',
  czechia: 'Czechia', 'czech republic': 'Czechia', ceko: 'Czechia', cze: 'Czechia', cz: 'Czechia',
  greece: 'Greece', yunani: 'Greece', gre: 'Greece', gr: 'Greece',
  romania: 'Romania', rumania: 'Romania', rou: 'Romania', ro: 'Romania',
  hungary: 'Hungary', hungaria: 'Hungary', hun: 'Hungary', hu: 'Hungary',
  russia: 'Russia', rusia: 'Russia', rus: 'Russia', ru: 'Russia',

  brazil: 'Brazil', brasil: 'Brazil', bra: 'Brazil', br: 'Brazil',
  argentina: 'Argentina', arg: 'Argentina', ar: 'Argentina',
  uruguay: 'Uruguay', uru: 'Uruguay', uy: 'Uruguay',
  colombia: 'Colombia', kolombia: 'Colombia', col: 'Colombia', co: 'Colombia',
  chile: 'Chile', chili: 'Chile', chi: 'Chile', cl: 'Chile',
  ecuador: 'Ecuador', ekuador: 'Ecuador', ecu: 'Ecuador', ec: 'Ecuador',
  peru: 'Peru', per: 'Peru', pe: 'Peru',
  paraguay: 'Paraguay', par: 'Paraguay', py: 'Paraguay',
  venezuela: 'Venezuela', ven: 'Venezuela', ve: 'Venezuela',
  bolivia: 'Bolivia', bol: 'Bolivia', bo: 'Bolivia',

  'united states': 'United States', 'amerika serikat': 'United States', usa: 'United States', us: 'United States',
  mexico: 'Mexico', meksiko: 'Mexico', mex: 'Mexico', mx: 'Mexico',
  canada: 'Canada', kanada: 'Canada', can: 'Canada', ca: 'Canada',
  'costa rica': 'Costa Rica', 'kosta rika': 'Costa Rica', crc: 'Costa Rica', cr: 'Costa Rica',
  panama: 'Panama', pan: 'Panama', pa: 'Panama',
  jamaica: 'Jamaica', jamaika: 'Jamaica', jam: 'Jamaica', jm: 'Jamaica',
  honduras: 'Honduras', hon: 'Honduras', hn: 'Honduras',

  morocco: 'Morocco', maroko: 'Morocco', mar: 'Morocco', ma: 'Morocco',
  egypt: 'Egypt', mesir: 'Egypt', egy: 'Egypt', eg: 'Egypt',
  algeria: 'Algeria', aljazair: 'Algeria', alg: 'Algeria', dz: 'Algeria',
  tunisia: 'Tunisia', tun: 'Tunisia', tn: 'Tunisia',
  senegal: 'Senegal', sen: 'Senegal', sn: 'Senegal',
  nigeria: 'Nigeria', nga: 'Nigeria', ng: 'Nigeria',
  'ivory coast': 'Ivory Coast', 'pantai gading': 'Ivory Coast', civ: 'Ivory Coast', ci: 'Ivory Coast',
  cameroon: 'Cameroon', kamerun: 'Cameroon', cmr: 'Cameroon', cm: 'Cameroon',
  ghana: 'Ghana', gha: 'Ghana', gh: 'Ghana',
  mali: 'Mali', mli: 'Mali', ml: 'Mali',
  'south africa': 'South Africa', 'afrika selatan': 'South Africa', rsa: 'South Africa', za: 'South Africa',
  'dr congo': 'DR Congo', 'rd kongo': 'DR Congo', cod: 'DR Congo', cd: 'DR Congo',

  'new zealand': 'New Zealand', 'selandia baru': 'New Zealand', nzl: 'New Zealand', nz: 'New Zealand',
  fiji: 'Fiji', fij: 'Fiji', fj: 'Fiji',
  tahiti: 'Tahiti', tah: 'Tahiti', pf: 'Tahiti',
  'papua new guinea': 'Papua New Guinea', 'papua nugini': 'Papua New Guinea', png: 'Papua New Guinea', pg: 'Papua New Guinea',
}

const ARAB_NORTH_AFRICA_COUNTRIES = new Set([
  'syr', 'ple', 'oma', 'bhr', 'kuw', 'lbn', 'yem', 'lby', 'sdn', 'mtn', 'com', 'dji', 'som',
  'suriah', 'palestina', 'oman', 'bahrain', 'kuwait', 'lebanon', 'yaman', 'libya', 'sudan', 'mauritania', 'komoro', 'djibouti', 'somalia',
])
const HISPANIC_LATAM_COUNTRIES = new Set([
  'slv', 'gua', 'nca', 'dom', 'pur', 'cub',
  'el salvador', 'guatemala', 'nikaragua', 'republik dominika', 'puerto riko', 'kuba',
])
const SLAVIC_BALKAN_COUNTRIES = new Set([
  'svk', 'svn', 'alb', 'geo', 'mkd', 'bih', 'mne', 'bul', 'blr', 'kos', 'arm', 'kaz', 'aze', 'est', 'lva', 'ltu', 'mda', 'cyp',
  'slowakia', 'slovenia', 'albania', 'georgia', 'makedonia utara', 'bosnia & herzegovina', 'montenegro', 'bulgaria', 'belarus', 'kosovo', 'armenia', 'kazakhstan', 'azerbaijan', 'estonia', 'latvia', 'lituania', 'moldova', 'siprus',
])
const AFRICA_FRANCOPHONE_COUNTRIES = new Set([
  'bfa', 'gui', 'gab', 'ben', 'mad', 'tog', 'nig', 'cgo', 'cta', 'bdi', 'cha', 'cpv', 'gnb', 'ang', 'moz', 'stp', 'eqg',
  'burkina faso', 'guinea', 'gabon', 'benin', 'madagaskar', 'togo', 'niger', 'kongo', 'republik afrika tengah', 'burundi', 'chad', 'tanjung verde', 'guinea-bissau', 'angola', 'mozambik', 'são tomé & príncipe', 'guinea khatulistiwa',
])
const CARIBBEAN_ANGLOPHONE_COUNTRIES = new Set([
  'hai', 'cuw', 'tri', 'sur', 'skn', 'guy', 'lca', 'ber', 'atg', 'vin', 'grn', 'msr', 'brb', 'blz', 'dma', 'aru', 'cay', 'bah', 'tca', 'vgb', 'vir', 'aia',
  'haiti', 'curaçao', 'trinidad & tobago', 'suriname', 'saint kitts & nevis', 'guyana', 'saint lucia', 'bermuda', 'antigua & barbuda', 'saint vincent & grenadines', 'grenada', 'montserrat', 'barbados', 'belize', 'dominika', 'aruba', 'kepulauan cayman', 'bahama', 'kepulauan turks & caicos', 'kepulauan virgin britania', 'kepulauan virgin as', 'anguilla',
])
const NORDIC_EUROPEAN_COUNTRIES = new Set([
  'fin', 'lux', 'mlt', 'and', 'gib', 'lie', 'smr', 'fro', 'isr',
  'finlandia', 'luksemburg', 'malta', 'andorra', 'gibraltar', 'liechtenstein', 'san marino', 'kepulauan faroe', 'israel',
])

const FIFA_LOOKUP = new Map<string, (typeof FIFA_COUNTRIES)[number]>()
for (const fc of FIFA_COUNTRIES) {
  FIFA_LOOKUP.set(fc.name.toLowerCase(), fc)
  FIFA_LOOKUP.set(fc.fifaCode.toLowerCase(), fc)
  FIFA_LOOKUP.set(fc.isoCode.toLowerCase(), fc)
  FIFA_LOOKUP.set(fc.id.toLowerCase(), fc)
}

export function resolveNamePoolForNationality(nationalityOrCode: string): NamePool {
  const key = (nationalityOrCode || '').trim().toLowerCase()
  const canonical = ALIAS_TO_CANONICAL[key]
  if (canonical && COUNTRY_SPECIFIC_NAMES[canonical]) {
    return COUNTRY_SPECIFIC_NAMES[canonical]!
  }

  const fc = FIFA_LOOKUP.get(key)
  const fifaKey = fc?.fifaCode.toLowerCase() ?? key
  const nameKey = fc?.name.toLowerCase() ?? key

  if (ARAB_NORTH_AFRICA_COUNTRIES.has(fifaKey) || ARAB_NORTH_AFRICA_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.arab_north_africa
  }
  if (HISPANIC_LATAM_COUNTRIES.has(fifaKey) || HISPANIC_LATAM_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.hispanic_latam
  }
  if (SLAVIC_BALKAN_COUNTRIES.has(fifaKey) || SLAVIC_BALKAN_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.slavic_balkan
  }
  if (AFRICA_FRANCOPHONE_COUNTRIES.has(fifaKey) || AFRICA_FRANCOPHONE_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.africa_francophone
  }
  if (CARIBBEAN_ANGLOPHONE_COUNTRIES.has(fifaKey) || CARIBBEAN_ANGLOPHONE_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.caribbean_anglophone
  }
  if (NORDIC_EUROPEAN_COUNTRIES.has(fifaKey) || NORDIC_EUROPEAN_COUNTRIES.has(nameKey)) {
    return REGIONAL_FALLBACK_POOLS.nordic_european
  }

  if (fc) {
    switch (fc.confederation) {
      case 'CONMEBOL':
        return REGIONAL_FALLBACK_POOLS.hispanic_latam
      case 'UEFA':
        return REGIONAL_FALLBACK_POOLS.nordic_european
      case 'CONCACAF':
        return REGIONAL_FALLBACK_POOLS.caribbean_anglophone
      case 'CAF':
        return REGIONAL_FALLBACK_POOLS.africa_anglophone
      case 'OFC':
        return REGIONAL_FALLBACK_POOLS.oceania_pacific
      case 'AFC':
      default:
        return REGIONAL_FALLBACK_POOLS.asian_regional
    }
  }

  return REGIONAL_FALLBACK_POOLS.nordic_european
}
