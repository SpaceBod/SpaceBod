export const site = {
  name: 'Gian-Luca Fenocchi',
  shortName: 'Luca F',
  tagline: 'Software engineer, working in robotics.',
  intro: 'I design and build systems end to end, from the architecture down to the firmware and PCBs underneath. Currently lead robotics engineer at REEF.',
  email: 'gianluca@fenocchi.net',
  links: [
    { label: 'GitHub', href: 'https://github.com/SpaceBod' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gfenocchi/' },
    { label: 'Instagram', href: 'https://www.instagram.com/g_fenocchi/' },
  ],
  timeline: [
    { what: 'Lead Robotics Engineer', where: 'REEF', about: 'Food robotics', when: '2026 – now' },
    { what: 'PCB Designer', where: 'Freelance', about: 'Custom boards, up to MIL spec', when: '2025 – now' },
    { what: 'Lead Software Engineer', where: 'KAIKAKU', about: 'Food robotics', when: '2024 – 2026' },
    { what: 'Software Developer, intern then part-time', where: 'Cordel', about: 'AI railway inspection', when: '2023 – 2024' },
    { what: 'MEng Electronic & Information Engineering', where: 'Imperial College London', about: 'Focus on AI/ML and robotics', when: '2020 – 2024' },
  ],
  skills: [
    { area: 'Languages', icon: 'code', items: ['TypeScript', 'Python', 'C/C++', 'Java', 'Kotlin', 'Dart', 'SQL'] },
    {
      area: 'Cloud',
      icon: 'cloud',
      items: [
        ['AWS', 'CDK, Lambda, IoT Core, ECS'],
        ['Azure', 'Functions, Service Bus, Event Grid'],
        'Serverless',
        'Docker',
        'CI/CD',
      ],
    },
    { area: 'Data', icon: 'database', items: ['PostgreSQL', 'MongoDB', 'Redis', 'pandas', 'PyTorch', 'OpenCV'] },
    { area: 'Web & mobile', icon: 'screen', items: ['React', 'React Native', 'Flutter', 'Three.js', 'Electron'] },
    {
      area: 'Robotics',
      icon: 'arm',
      items: ['ROS 2', 'MoveIt', 'Motion planning', 'Behaviour trees', 'SLAM', 'LiDAR point clouds', ['Universal Robots', 'UR5e']],
    },
    { area: 'Embedded', icon: 'chip', items: ['FreeRTOS', 'ESP32', 'MQTT', 'Protobuf', 'Serial protocols'] },
    {
      area: 'Hardware',
      icon: 'bolt',
      items: [['PCB design', 'EasyEDA Pro'], 'Power electronics', ['Motor drivers', 'DC, stepper, FOC'], 'Sensor front ends'],
    },
  ] satisfies { area: string; icon: string; items: (string | [string, string])[] }[],

  cloudinary: {
    cloudName: '',
    tag: 'portfolio',
  },
}
