import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialties: [{ type: String }],
});

const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  doctors: [DoctorSchema],
});

// Feature & Facts item shown in frontend accordion
const FeatureFactSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
});

// FAQ item shown in frontend accordion
const FAQItemSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
});

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },

  location: {
    city: { type: String },
    state: { type: String },
    country: { type: String },
  },

  rating: { type: Number },
  googleReviewsRating: { type: Number },
  userScore: { type: Number },
  foundedYear: { type: Number },
  totalPatients: { type: Number, default: 0 },
  totalUnits: { type: Number, default: 0 },

  sizeAndCapacity: {
    operationTheatres: { type: Number, default: 0 },
    icus: { type: Number, default: 0 },
    patientBeds: { type: Number, default: 0 },
  },

  clinicType: { type: String },
  typeOfCare: { type: String },
  ageGroup: { type: String },

  about: { type: String },
  primaryFocus: { type: String },

  departments: [DepartmentSchema],

  // Features & Facts as displayed in the frontend
  featureAndFacts: [FeatureFactSchema],

  // Frequently Asked Questions
  faq: [FAQItemSchema],

  totalDoctors: { type: Number, default: 0 },

  mainImage: { type: String, trim: true },
  gallery: [{
    type: String,
    trim: true
  }],
}, { timestamps: true });

export default mongoose.model("Hospital", HospitalSchema);
