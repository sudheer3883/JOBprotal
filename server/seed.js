const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const StudentProfile = require('./models/StudentProfile');
const RecruiterProfile = require('./models/RecruiterProfile');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');
const SavedJob = require('./models/SavedJob');
const Notification = require('./models/Notification');
const ContactMessage = require('./models/ContactMessage');

dotenv.config({ path: path.join(__dirname, '.env') });

/**
 * Create a tiny valid sample PDF file in /uploads so seeded student resume preview/download works locally.
 */
const ensureSamplePdf = () => {
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  const samplePath = path.join(uploadsDir, 'sample_resume.pdf');
  const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 96 >> stream
BT /F1 18 Tf 72 720 Td (Aarav Mehta - Full Stack Developer Resume) Tj 0 -28 Td /F1 12 Tf (Skills: React, Node.js, MongoDB, Express, TypeScript) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000387 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
455
%%EOF`;
  fs.writeFileSync(samplePath, minimalPdf);
  return '/uploads/sample_resume.pdf';
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      RecruiterProfile.deleteMany({}),
      Company.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      SavedJob.deleteMany({}),
      Notification.deleteMany({}),
      ContactMessage.deleteMany({}),
    ]);

    const sampleResumeUrl = ensureSamplePdf();

    // 1. Create Admin, Recruiters, and Students
    const admin = await User.create({
      name: 'Jobify Admin',
      email: 'admin@jobify.com',
      password: 'Password@123',
      role: 'admin',
    });

    const recruiter1 = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah@technova.io',
      password: 'Password@123',
      role: 'recruiter',
    });

    const recruiter2 = await User.create({
      name: 'David Chen',
      email: 'david@finpulse.com',
      password: 'Password@123',
      role: 'recruiter',
    });

    const recruiter3 = await User.create({
      name: 'Elena Rostova',
      email: 'elena@pixelcraft.design',
      password: 'Password@123',
      role: 'recruiter',
    });

    const student1 = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@student.edu',
      password: 'Password@123',
      role: 'student',
    });

    const student2 = await User.create({
      name: 'Maya Patel',
      email: 'maya@student.edu',
      password: 'Password@123',
      role: 'student',
    });

    // 2. Create Companies & Recruiter Profiles
    const company1 = await Company.create({
      owner: recruiter1._id,
      name: 'TechNova Cloud',
      industry: 'Cloud & SaaS Infrastructure',
      size: '201-500',
      website: 'https://technova.example.com',
      location: 'San Francisco, CA',
      foundedYear: 2019,
      description: 'TechNova Cloud builds high-throughput developer infrastructure, observability dashboards, and distributed APIs trusted by modern engineering teams.',
      verified: true,
    });

    const company2 = await Company.create({
      owner: recruiter2._id,
      name: 'FinPulse Analytics',
      industry: 'FinTech & Data Science',
      size: '51-200',
      website: 'https://finpulse.example.com',
      location: 'New York, NY',
      foundedYear: 2021,
      description: 'FinPulse Analytics powers real-time risk intelligence and predictive treasury forecasting for fast-growing digital banks.',
      verified: true,
    });

    const company3 = await Company.create({
      owner: recruiter3._id,
      name: 'PixelCraft Studio',
      industry: 'Product Design & Media',
      size: '11-50',
      website: 'https://pixelcraft.example.com',
      location: 'Austin, TX',
      foundedYear: 2020,
      description: 'PixelCraft Studio partners with global startups to craft accessible design systems, web apps, and interactive brand experiences.',
      verified: true,
    });

    await RecruiterProfile.insertMany([
      {
        user: recruiter1._id,
        company: company1._id,
        fullName: 'Sarah Jenkins',
        email: recruiter1.email,
        phone: '+1 (415) 555-0142',
        designation: 'Head of Engineering Talent',
      },
      {
        user: recruiter2._id,
        company: company2._id,
        fullName: 'David Chen',
        email: recruiter2.email,
        phone: '+1 (212) 555-0189',
        designation: 'Senior Technical Recruiter',
      },
      {
        user: recruiter3._id,
        company: company3._id,
        fullName: 'Elena Rostova',
        email: recruiter3.email,
        phone: '+1 (512) 555-0124',
        designation: 'Design Hiring Lead',
      },
    ]);

    // 3. Create Student Profiles
    const studentProfile1 = await StudentProfile.create({
      user: student1._id,
      fullName: 'Aarav Mehta',
      email: student1.email,
      phone: '+1 (408) 555-0193',
      location: 'San Jose, CA',
      headline: 'Full Stack MERN Developer | B.Tech Computer Science',
      education: [
        {
          institution: 'State University of Technology',
          degree: 'B.Tech in Computer Science',
          fieldOfStudy: 'Software Engineering',
          startYear: '2022',
          endYear: '2026',
          grade: '3.88 GPA',
        },
      ],
      skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'TypeScript', 'Bootstrap'],
      experience: [
        {
          title: 'Web Development Intern',
          company: 'CloudBridge Labs',
          duration: 'May 2025 - Aug 2025',
          description: 'Built responsive React dashboards and optimized REST endpoints reducing latency by 28%.',
        },
      ],
      portfolioUrl: 'https://aaravmehta.dev',
      linkedinUrl: 'https://linkedin.com/in/aaravmehta',
      githubUrl: 'https://github.com/aaravmehta',
      aboutMe: 'Final-year Computer Science student passionate about scalable web apps, clean UI architecture, and distributed systems.',
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Aarav_Mehta_Resume.pdf',
      resumeUploadedAt: new Date(),
    });

    const studentProfile2 = await StudentProfile.create({
      user: student2._id,
      fullName: 'Maya Patel',
      email: student2.email,
      phone: '+1 (646) 555-0118',
      location: 'New York, NY',
      headline: 'Product Designer & Frontend Engineer',
      education: [
        {
          institution: 'Parsons Design & Tech Institute',
          degree: 'B.S. in Interaction Design',
          fieldOfStudy: 'Human-Computer Interaction',
          startYear: '2022',
          endYear: '2026',
          grade: '3.92 GPA',
        },
      ],
      skills: ['Figma', 'React', 'CSS3', 'UI/UX Design', 'Prototyping', 'JavaScript'],
      experience: [],
      portfolioUrl: 'https://mayapatel.design',
      linkedinUrl: 'https://linkedin.com/in/mayapatel',
      githubUrl: 'https://github.com/mayapatel',
      aboutMe: 'Design-minded developer focused on intuitive SaaS interfaces and accessible component libraries.',
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Maya_Patel_Resume.pdf',
      resumeUploadedAt: new Date(),
    });

    // 4. Create Jobs & Internships
    const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const jobs = await Job.insertMany([
      {
        recruiter: recruiter1._id,
        company: company1._id,
        title: 'Senior Full Stack MERN Engineer',
        companyName: company1.name,
        description:
          'Lead the development of customer-facing observability dashboards and scalable microservices using React, Node.js, Express, and MongoDB. Collaborate closely with product designers and platform engineers to ship reliable features.',
        responsibilities: [
          'Architect reusable React components and state management flows',
          'Design high-performance MongoDB schemas and RESTful APIs',
          'Mentor junior engineers and conduct thorough code reviews',
        ],
        jobType: 'Job',
        employmentType: 'Full-time',
        workMode: 'Hybrid',
        category: 'Software Engineering',
        location: 'San Francisco, CA',
        salaryMin: 125000,
        salaryMax: 165000,
        salaryCurrency: 'USD',
        salaryPeriod: 'year',
        requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express', 'TypeScript'],
        experienceLevel: 'Mid-Level (2-5 yrs)',
        education: "Bachelor's in Computer Science or equivalent",
        applicationDeadline: futureDate(45),
        openings: 3,
        status: 'approved',
        isActive: true,
        featured: true,
        viewsCount: 342,
      },
      {
        recruiter: recruiter1._id,
        company: company1._id,
        title: 'Frontend Engineering Intern (React)',
        companyName: company1.name,
        description:
          'Join our core web experience team for a 12-week paid internship building modern SaaS UI components, analytics charts, and accessible workflows.',
        responsibilities: [
          'Implement responsive UI screens with React and Bootstrap/CSS',
          'Integrate REST APIs and add client-side validation',
          'Participate in agile sprint planning and demos',
        ],
        jobType: 'Internship',
        employmentType: 'Internship',
        workMode: 'Remote',
        category: 'Software Engineering',
        location: 'Remote (US)',
        salaryMin: 3200,
        salaryMax: 4200,
        salaryCurrency: 'USD',
        salaryPeriod: 'month',
        duration: '3 Months',
        requiredSkills: ['React', 'JavaScript', 'CSS3', 'Git'],
        experienceLevel: 'Fresher / Entry',
        education: 'Pursuing B.S./B.Tech in CS or related field',
        applicationDeadline: futureDate(30),
        openings: 4,
        status: 'approved',
        isActive: true,
        featured: true,
        viewsCount: 280,
      },
      {
        recruiter: recruiter2._id,
        company: company2._id,
        title: 'Data Science & ML Analyst',
        companyName: company2.name,
        description:
          'Build predictive credit scoring pipelines, anomaly detection models, and executive BI dashboards for enterprise banking clients.',
        responsibilities: [
          'Analyze large financial datasets using Python and SQL',
          'Deploy and monitor ML models in production',
          'Communicate insights clearly to non-technical stakeholders',
        ],
        jobType: 'Job',
        employmentType: 'Full-time',
        workMode: 'On-site',
        category: 'Data Science',
        location: 'New York, NY',
        salaryMin: 110000,
        salaryMax: 140000,
        salaryCurrency: 'USD',
        salaryPeriod: 'year',
        requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Statistics'],
        experienceLevel: 'Junior (1-2 yrs)',
        education: "Bachelor's or Master's in Data Science, Math, or CS",
        applicationDeadline: futureDate(35),
        openings: 2,
        status: 'approved',
        isActive: true,
        featured: true,
        viewsCount: 195,
      },
      {
        recruiter: recruiter2._id,
        company: company2._id,
        title: 'FinTech Data Analytics Intern',
        companyName: company2.name,
        description:
          'Summer internship opportunity working alongside quantitative analysts to clean transaction streams and build interactive Recharts/BI reports.',
        responsibilities: [
          'Write clean SQL queries and Python notebooks',
          'Assist with weekly risk reporting automation',
        ],
        jobType: 'Internship',
        employmentType: 'Internship',
        workMode: 'Hybrid',
        category: 'Data Science',
        location: 'New York, NY',
        salaryMin: 2800,
        salaryMax: 3500,
        salaryCurrency: 'USD',
        salaryPeriod: 'month',
        duration: '6 Months',
        requiredSkills: ['Python', 'SQL', 'Excel', 'Data Visualization'],
        experienceLevel: 'Fresher / Entry',
        education: 'Undergraduate or Graduate student',
        applicationDeadline: futureDate(25),
        openings: 2,
        status: 'approved',
        isActive: true,
        featured: false,
        viewsCount: 144,
      },
      {
        recruiter: recruiter3._id,
        company: company3._id,
        title: 'Product UI/UX Designer',
        companyName: company3.name,
        description:
          'Craft clean, human-centered SaaS interfaces, design tokens, and interactive Figma prototypes for fast-scaling B2B products.',
        responsibilities: [
          'Own end-to-end UX flows from wireframes to polished Figma specs',
          'Maintain and evolve multi-brand design systems',
          'Conduct user interviews and usability testing',
        ],
        jobType: 'Job',
        employmentType: 'Full-time',
        workMode: 'Remote',
        category: 'UI/UX Design',
        location: 'Austin, TX',
        salaryMin: 90000,
        salaryMax: 120000,
        salaryCurrency: 'USD',
        salaryPeriod: 'year',
        requiredSkills: ['Figma', 'UI/UX Design', 'Design Systems', 'Prototyping'],
        experienceLevel: 'Junior (1-2 yrs)',
        education: 'Degree in Design, HCI, or strong portfolio',
        applicationDeadline: futureDate(40),
        openings: 1,
        status: 'approved',
        isActive: true,
        featured: true,
        viewsCount: 215,
      },
      {
        recruiter: recruiter3._id,
        company: company3._id,
        title: 'Product Design Intern',
        companyName: company3.name,
        description:
          'Collaborate with senior designers on real client sprints, learn component architecture in Figma, and ship user-tested flows.',
        responsibilities: [
          'Create user journey maps and low-fi wireframes',
          'Build responsive component variants in Figma',
        ],
        jobType: 'Internship',
        employmentType: 'Internship',
        workMode: 'Remote',
        category: 'UI/UX Design',
        location: 'Remote',
        salaryMin: 2200,
        salaryMax: 2800,
        salaryCurrency: 'USD',
        salaryPeriod: 'month',
        duration: '3 Months',
        requiredSkills: ['Figma', 'Prototyping', 'Wireframing'],
        experienceLevel: 'Fresher / Entry',
        education: 'Design or CS student',
        applicationDeadline: futureDate(28),
        openings: 2,
        status: 'approved',
        isActive: true,
        featured: false,
        viewsCount: 162,
      },
      {
        recruiter: recruiter1._id,
        company: company1._id,
        title: 'Backend Node.js Developer',
        companyName: company1.name,
        description:
          'Design resilient REST and webhook APIs, authentication services, and background job queues powering TechNova Cloud.',
        responsibilities: [
          'Write modular Express controllers and Mongoose aggregations',
          'Improve API security, rate limiting, and test coverage',
        ],
        jobType: 'Job',
        employmentType: 'Full-time',
        workMode: 'Remote',
        category: 'Software Engineering',
        location: 'Remote',
        salaryMin: 105000,
        salaryMax: 135000,
        salaryCurrency: 'USD',
        salaryPeriod: 'year',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Docker'],
        experienceLevel: 'Junior (1-2 yrs)',
        education: "Bachelor's in Computer Science",
        applicationDeadline: futureDate(50),
        openings: 2,
        status: 'approved',
        isActive: true,
        featured: true,
        viewsCount: 267,
      },
      {
        recruiter: recruiter2._id,
        company: company2._id,
        title: 'Product Marketing Associate',
        companyName: company2.name,
        description:
          'Own product launches, customer case studies, and B2B growth campaigns across LinkedIn, developer blogs, and webinars.',
        responsibilities: [
          'Draft compelling product messaging and landing page copy',
          'Track campaign attribution and funnel metrics',
        ],
        jobType: 'Job',
        employmentType: 'Full-time',
        workMode: 'Hybrid',
        category: 'Marketing & Growth',
        location: 'New York, NY',
        salaryMin: 75000,
        salaryMax: 95000,
        salaryCurrency: 'USD',
        salaryPeriod: 'year',
        requiredSkills: ['Content Strategy', 'SEO', 'Analytics', 'Copywriting'],
        experienceLevel: 'Fresher / Entry',
        education: "Bachelor's in Marketing, Business, or Communications",
        applicationDeadline: futureDate(32),
        openings: 1,
        status: 'approved',
        isActive: true,
        featured: false,
        viewsCount: 118,
      },
      {
        recruiter: recruiter1._id,
        company: company1._id,
        title: 'DevOps & Cloud Security Intern',
        companyName: company1.name,
        description:
          'Gain hands-on experience automating CI/CD pipelines, container builds, and cloud IAM auditing.',
        responsibilities: [
          'Maintain GitHub Actions workflows and test environments',
          'Monitor application health and alert rules',
        ],
        jobType: 'Internship',
        employmentType: 'Internship',
        workMode: 'Hybrid',
        category: 'DevOps & Cloud',
        location: 'San Francisco, CA',
        salaryMin: 3000,
        salaryMax: 3800,
        salaryCurrency: 'USD',
        salaryPeriod: 'month',
        duration: '4 Months',
        requiredSkills: ['Linux', 'Docker', 'AWS', 'CI/CD'],
        experienceLevel: 'Fresher / Entry',
        education: 'Pursuing CS or IT degree',
        applicationDeadline: futureDate(21),
        openings: 2,
        status: 'pending',
        isActive: true,
        featured: false,
        viewsCount: 42,
      },
    ]);

    // 5. Create Applications with realistic statuses & dates across recent months
    const monthsAgo = (m) => {
      const d = new Date();
      d.setMonth(d.getMonth() - m);
      return d;
    };

    const app1 = await Application.create({
      job: jobs[1]._id,
      student: student1._id,
      studentProfile: studentProfile1._id,
      recruiter: recruiter1._id,
      company: company1._id,
      studentName: student1.name,
      studentEmail: student1.email,
      studentPhone: studentProfile1.phone,
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Aarav_Mehta_Resume.pdf',
      coverLetter: 'Excited to contribute my React and Node.js internship experience to TechNova Cloud.',
      status: 'Interview Scheduled',
      interviewDetails: {
        date: '2026-12-20',
        time: '11:00 AM PST',
        mode: 'Video Call',
        linkOrLocation: 'https://meet.google.com/jobify-demo-call',
        notes: '45-minute technical React & JavaScript pairing session.',
      },
      statusHistory: [
        { status: 'Applied', note: 'Submitted application', updatedAt: monthsAgo(1) },
        { status: 'Shortlisted', note: 'Strong portfolio match', updatedAt: monthsAgo(0) },
        { status: 'Interview Scheduled', note: 'Technical round scheduled', updatedAt: new Date() },
      ],
      createdAt: monthsAgo(1),
    });

    const app2 = await Application.create({
      job: jobs[6]._id,
      student: student1._id,
      studentProfile: studentProfile1._id,
      recruiter: recruiter1._id,
      company: company1._id,
      studentName: student1.name,
      studentEmail: student1.email,
      studentPhone: studentProfile1.phone,
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Aarav_Mehta_Resume.pdf',
      coverLetter: 'I have built multiple Express & MongoDB REST APIs and would love to join the backend team.',
      status: 'Shortlisted',
      statusHistory: [
        { status: 'Applied', note: 'Submitted application', updatedAt: monthsAgo(2) },
        { status: 'Shortlisted', note: 'Shortlisted by hiring manager', updatedAt: monthsAgo(1) },
      ],
      createdAt: monthsAgo(2),
    });

    const app3 = await Application.create({
      job: jobs[2]._id,
      student: student1._id,
      studentProfile: studentProfile1._id,
      recruiter: recruiter2._id,
      company: company2._id,
      studentName: student1.name,
      studentEmail: student1.email,
      studentPhone: studentProfile1.phone,
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Aarav_Mehta_Resume.pdf',
      coverLetter: 'Interested in applying analytical engineering skills to FinPulse.',
      status: 'Applied',
      createdAt: new Date(),
    });

    const app4 = await Application.create({
      job: jobs[4]._id,
      student: student2._id,
      studentProfile: studentProfile2._id,
      recruiter: recruiter3._id,
      company: company3._id,
      studentName: student2.name,
      studentEmail: student2.email,
      studentPhone: studentProfile2.phone,
      resumeUrl: sampleResumeUrl,
      resumeOriginalName: 'Maya_Patel_Resume.pdf',
      coverLetter: 'Attached my Figma portfolio and design system case studies.',
      status: 'Shortlisted',
      createdAt: monthsAgo(1),
    });

    await Job.updateOne({ _id: jobs[1]._id }, { applicantsCount: 1 });
    await Job.updateOne({ _id: jobs[6]._id }, { applicantsCount: 1 });
    await Job.updateOne({ _id: jobs[2]._id }, { applicantsCount: 1 });
    await Job.updateOne({ _id: jobs[4]._id }, { applicantsCount: 1 });

    // 6. Saved Jobs
    await SavedJob.insertMany([
      { user: student1._id, job: jobs[0]._id },
      { user: student1._id, job: jobs[3]._id },
      { user: student2._id, job: jobs[5]._id },
    ]);

    // 7. Notifications
    await Notification.insertMany([
      {
        recipient: student1._id,
        sender: recruiter1._id,
        type: 'interview_scheduled',
        title: 'Interview Scheduled!',
        message: 'TechNova Cloud scheduled your video interview for Frontend Engineering Intern (React).',
        link: '/student/applications',
        relatedJob: jobs[1]._id,
        relatedApplication: app1._id,
        isRead: false,
      },
      {
        recipient: student1._id,
        sender: recruiter1._id,
        type: 'application_shortlisted',
        title: 'Application Shortlisted',
        message: 'You were shortlisted for Backend Node.js Developer at TechNova Cloud.',
        link: '/student/applications',
        relatedJob: jobs[6]._id,
        relatedApplication: app2._id,
        isRead: false,
      },
      {
        recipient: recruiter1._id,
        sender: student1._id,
        type: 'application_received',
        title: 'New Application Received',
        message: 'Aarav Mehta applied for Frontend Engineering Intern (React).',
        link: '/recruiter/applications',
        relatedJob: jobs[1]._id,
        relatedApplication: app1._id,
        isRead: false,
      },
    ]);

    console.log('Seeded Jobify database successfully!');
    console.log('-------------------------------------------');
    console.log('Demo Accounts (Password for all: Password@123):');
    console.log(`Admin:     ${admin.email}`);
    console.log(`Recruiter: ${recruiter1.email} (TechNova Cloud)`);
    console.log(`Recruiter: ${recruiter2.email} (FinPulse Analytics)`);
    console.log(`Student:   ${student1.email} (Aarav Mehta)`);
    console.log(`Student:   ${student2.email} (Maya Patel)`);
    console.log('-------------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
