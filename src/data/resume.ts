export interface Education {
  title: string;
  subtitle?: string;
  period: string;
  place: string;
}

export interface Experience {
  title: string;
  /** azienda mostrata come link dopo "at" nel titolo */
  company?: { name: string; url: string };
  period: string;
  place?: string;
  points: string[];
}

export const education: Education[] = [
  {
    title: "Master's degree in Computer Engineering",
    subtitle: 'Artificial Intelligence & Robotics',
    period: '2022-2025',
    place: 'University of Padua, IT',
  },
  {
    title: "Bachelor's Degree in Computer Engineering",
    period: '2019-2022',
    place: 'University of Padua, IT',
  },
  {
    title: 'High School Diploma',
    subtitle: 'Scientific High School',
    period: '2014-2019',
    place: 'G.B. Benedetti, Venice, IT',
  },
];

export const experience: Experience[] = [
  {
    title: 'Software Engineer',
    company: { name: 'PLANK', url: 'https://www.plank.global/public/' },
    period: '2025-ongoing',
    place: 'Venice, Milan, IT',
    points: ['Full Stack developer', 'Integration of AI and ML services', 'Testing and automation', 'Mobile development'],
  },
  {
    title: 'Freelance developer',
    period: '2022-2025',
    points: ['Software development for individuals and associations'],
  },
  {
    title: 'Research internship',
    period: '2024-2025',
    points: [
      'Research internship at DEI laboratories of the University of Padua and Flexsight company related to 3D Reconstruction and Novel View Synthesis regarding Gaussian Splatting (3DGS & 2DGS)',
    ],
  },
  {
    title: 'Private Tutoring',
    period: '2020-ongoing',
    points: ['Lessons in computer science and programming', 'Math and physics tutoring'],
  },
];
