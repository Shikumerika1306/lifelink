import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import Receiver from '../models/Receiver.js';
import Organization from '../models/Organization.js';
import BloodRequest from '../models/BloodRequest.js';
import DonationHistory from '../models/DonationHistory.js';
import Notification from '../models/Notification.js';

export async function seedDatabaseIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Admin account
  const adminUser = await User.create({
    name: 'Platform Administrator',
    email: 'admin@blooddonor.org',
    password: passwordHash,
    role: 'admin',
    phone: '+91 9800000001',
  });

  // 2. Sample Donors across blood groups and cities
  const sampleDonors = [
    {
      fullName: 'Aarav Sharma',
      email: 'donor@blooddonor.org',
      bloodGroup: 'O+',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001',
      phone: '+91 9820112233',
      address: '14 Marine Drive, Fort',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'August',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Priya Nair',
      email: 'priya.nair@example.org',
      bloodGroup: 'A+',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400050',
      phone: '+91 9820223344',
      address: '22 Hill Road, Bandra West',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'July',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Rohan Verma',
      email: 'rohan.verma@example.org',
      bloodGroup: 'B+',
      city: 'Delhi',
      state: 'Delhi',
      pinCode: '110001',
      phone: '+91 9811334455',
      address: '8 Connaught Place',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'September',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Ananya Iyer',
      email: 'ananya.iyer@example.org',
      bloodGroup: 'O-',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      phone: '+91 9845445566',
      address: '45 MG Road',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'June',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Kabir Khan',
      email: 'kabir.khan@example.org',
      bloodGroup: 'AB+',
      city: 'Hyderabad',
      state: 'Telangana',
      pinCode: '500001',
      phone: '+91 9849556677',
      address: '12 Banjara Hills',
      isAvailable: true,
      isVerified: false,
      lastDonationMonth: '',
      lastDonationYear: null,
    },
    {
      fullName: 'Meera Deshmukh',
      email: 'meera.d@example.org',
      bloodGroup: 'A-',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411001',
      phone: '+91 9822667788',
      address: '5 Koregaon Park',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'May',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Vikram Patel',
      email: 'vikram.patel@example.org',
      bloodGroup: 'B-',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pinCode: '380001',
      phone: '+91 9825778899',
      address: '19 Navrangpura',
      isAvailable: false,
      isVerified: true,
      lastDonationMonth: 'November',
      lastDonationYear: 2026,
    },
    {
      fullName: 'Sneha Kulkarni',
      email: 'sneha.k@example.org',
      bloodGroup: 'AB-',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '600001',
      phone: '+91 9840889900',
      address: '30 Adyar Main Road',
      isAvailable: true,
      isVerified: true,
      lastDonationMonth: 'April',
      lastDonationYear: 2026,
    },
  ];

  const createdDonors = [];
  for (const d of sampleDonors) {
    const u = await User.create({
      name: d.fullName,
      email: d.email,
      password: passwordHash,
      role: 'donor',
      phone: d.phone,
    });
    const donor = await Donor.create({
      user: u._id,
      ...d,
      age: 28,
      consentToShare: true,
      termsAccepted: true,
    });
    createdDonors.push(donor);
  }

  await DonationHistory.create({
    donor: createdDonors[0]._id,
    donationDate: new Date('2026-08-14'),
    hospitalOrCenter: 'KEM Hospital Blood Bank',
    city: 'Mumbai',
    units: 1,
    notes: 'Whole blood donation',
  });

  // 3. Sample Receiver
  const receiverUser = await User.create({
    name: 'Neha Gupta',
    email: 'receiver@blooddonor.org',
    password: passwordHash,
    role: 'receiver',
    phone: '+91 9810998877',
  });

  await Receiver.create({
    user: receiverUser._id,
    fullName: 'Neha Gupta',
    age: 34,
    phone: '+91 9810998877',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: '77 Dadar East',
  });

  // 4. Sample Organizations (one verified, one pending)
  const verifiedOrgUser = await User.create({
    name: 'City Care Blood Bank',
    email: 'org@blooddonor.org',
    password: passwordHash,
    role: 'organization',
    phone: '+91 2240001122',
  });

  await Organization.create({
    user: verifiedOrgUser._id,
    organizationName: 'City Care Blood Bank',
    headOfOrganization: 'Dr. Rajesh Mehta',
    organizationType: 'Blood bank',
    services: ['Whole Blood Collection', 'Platelet Apheresis', 'Emergency Supply'],
    email: 'org@blooddonor.org',
    phone: '+91 2240001122',
    city: 'Mumbai',
    address: '101 Parel Hospital Lane',
    verificationStatus: 'verified',
    events: [
      {
        title: 'Annual Community Blood Drive',
        date: new Date('2027-01-20'),
        location: 'Civic Auditorium, Mumbai',
        description: 'Open voluntary blood donation camp with certified medical staff.',
      },
    ],
  });

  const pendingOrgUser = await User.create({
    name: 'Hopewell Community Hospital',
    email: 'pending-org@example.org',
    password: passwordHash,
    role: 'organization',
    phone: '+91 1140003344',
  });

  await Organization.create({
    user: pendingOrgUser._id,
    organizationName: 'Hopewell Community Hospital',
    headOfOrganization: 'Dr. Sunita Rao',
    organizationType: 'Hospital',
    services: ['Emergency Transfusion', 'Component Separation'],
    email: 'pending-org@example.org',
    phone: '+91 1140003344',
    city: 'Delhi',
    address: '44 Saket District Centre',
    verificationStatus: 'pending',
  });

  // 5. Sample Blood Request
  const sampleRequest = await BloodRequest.create({
    requester: receiverUser._id,
    requesterRole: 'receiver',
    bloodGroup: 'O+',
    unitsRequired: 2,
    hospitalName: 'Lilavati Hospital',
    city: 'Mumbai',
    location: 'Bandra Reclamation',
    requiredDate: new Date('2027-01-05'),
    priority: 'Urgent',
    contactPerson: 'Neha Gupta',
    phone: '+91 9810998877',
    additionalInfo: 'Scheduled surgical procedure; please coordinate with blood bank desk.',
    status: 'Searching',
    matchedDonors: [
      {
        donor: createdDonors[0]._id,
        status: 'pending',
      },
    ],
  });

  await Notification.create([
    {
      user: createdDonors[0].user,
      title: 'Urgent O+ Blood Request in Mumbai',
      message: '2 unit(s) needed at Lilavati Hospital (Urgent priority).',
      type: 'request',
      relatedRequest: sampleRequest._id,
    },
    {
      user: adminUser._id,
      title: 'Pending Organization Verification',
      message: 'Hopewell Community Hospital is awaiting verification review.',
      type: 'verification',
    },
  ]);

  console.log('Seeded initial Blood Donor Platform data.');
}
