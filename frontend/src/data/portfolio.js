// All the words on the website live here. Edit this file to update your portfolio.

export const profile = {
  firstName: 'Muthu',
  lastName: 'Venkataraman',
  photo: '/muthu.jpg',
  role: 'Software Engineer',
  company: 'AVG Primetech',
  city: 'Bengaluru',
  email: 'muthukdm45@gmail.com',
  linkedin: 'https://www.linkedin.com/in/muthu-venkataraman/',
  github: '', // Add your GitHub link and it will appear in the footer.
  resume: '', // Put resume.pdf in the "public" folder and write '/resume.pdf' here.
  intro: 'I build websites, and the backends that keep websites and mobile apps running.',
}

export const about = {
  title: 'I work on both sides of the screen',
  paragraphs: [
    'I’m a software engineer at AVG Primetech in Bengaluru. I work mainly with React, Node.js, Express and MongoDB.',
    'Some days that means an interface people use on their phone. Other days it’s the API behind an app on Google Play: logins, products, orders and the data they depend on.',
  ],
  facts: [
    { label: 'Company', value: 'AVG Primetech' },
    { label: 'Based in', value: 'Bengaluru, India' },
    { label: 'Studied at', value: 'M.A.M. College of Engineering' },
    { label: 'Name', value: 'Muthu means “pearl” in Tamil' },
  ],
}

// Every skill becomes a key on the 3D keyboard. One group is one row of keys.
export const skillGroups = [
  { title: 'Frontend', color: '#ff7f66', skills: ['React', 'JavaScript', 'Tailwind', 'HTML5', 'CSS3'] },
  { title: 'Backend', color: '#ffb95e', skills: ['Node.js', 'Express', 'REST APIs', 'Postman'] },
  { title: 'Database', color: '#4fd1a5', skills: ['MongoDB', 'Mongoose', 'PostgreSQL'] },
  { title: 'Hosting', color: '#8fc9ea', skills: ['Web Hosting'] },
]

export const projects = [
  {
    name: 'TaskGo',
    url: 'https://taskgo.in/',
    image: '/projects/taskgo.jpg',
    kind: 'Task management',
    text: 'Admins assign work and teams track it to the finish, with separate dashboards and email notifications.',
  },
  {
    name: 'Origin Organic',
    url: 'https://originorganic.in/',
    image: '/projects/origin-organic.jpg',
    kind: 'Online store',
    text: 'A store for organic food. Shoppers browse by category, fill a cart and follow their orders.',
  },
  {
    name: 'Nizcare',
    url: 'https://www.nizcare.com/',
    image: '/projects/nizcare.jpg',
    kind: 'Health platform',
    text: 'Employees book lab tests and consultations, and HR teams follow wellness programmes from one dashboard.',
  },
  {
    name: 'AVG Mart',
    url: 'https://avgmart.com/',
    image: '/projects/avg-mart.jpg',
    kind: 'Marketplace',
    text: 'More than twenty categories, delivery by location and seller accounts.',
  },
  {
    name: 'AVG Forex',
    url: 'https://avgforex.com/',
    image: '/projects/avg-forex.jpg',
    kind: 'Trading website',
    text: 'The website and account entry point for a platform covering currencies, metals, indices and crypto.',
  },
  {
    name: 'AVG Staking',
    url: 'https://avgstaking.com/',
    image: '/projects/avg-staking.jpg',
    kind: 'Member platform',
    text: 'Registration, KYC, deposits and withdrawals for members, with their plans and history.',
  },
]

// Android apps on Google Play whose backend you built.
export const apps = [
  {
    name: 'AVG Mart',
    url: 'https://play.google.com/store/apps/details?id=com.avg.avgmart',
    image: '/apps/avg-mart.jpg',
    text: 'Shopping app: product search, cart, checkout and order tracking.',
  },
  {
    name: 'AVG Mart Seller',
    url: 'https://play.google.com/store/apps/details?id=com.avg.martseller',
    image: '/apps/avg-mart-seller.jpg',
    text: 'For shop owners: products, stock, categories and orders.',
  },
  {
    name: 'AVG Staking 3.0',
    url: 'https://play.google.com/store/apps/details?id=com.avg.avgstaking',
    image: '/apps/avg-staking.jpg',
    text: 'Member accounts, plans, rewards and transaction records.',
  },
]

// Fill in "period" (for example 'Jan 2024 to now') and it will appear. Leave it empty to hide it.
export const experience = [
  {
    title: 'Software Engineer',
    place: 'AVG Primetech, Bengaluru',
    period: 'Mar 2026 to present',
    points: [
      'Built the backend for three Android apps on Google Play: AVG Mart, AVG Mart Seller and AVG Staking.',
      'Build web products such as AVG Mart, AVG Forex and AVG Staking with React and Node.js.',
    ],
  },
  {
    title: 'Web Developer',
    place: 'Nizcare',
    period: 'Jun 2024 to Feb 2026',
    points: ['Worked on the Nizcare health platform, where employees book lab tests and HR teams follow wellness programmes.'],
  },
  {
    title: 'B.Tech, Artificial Intelligence and Data Science',
    place: 'M.A.M. College of Engineering',
    period: '',
    points: [],
  },
]
