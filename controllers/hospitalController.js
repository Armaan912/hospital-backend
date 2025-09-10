import Hospital from "../models/Hospital.js";

const calculateTotalDoctors = (departments) => {
  return departments.reduce((total, dept) => total + (dept.doctors ? dept.doctors.length : 0), 0);
};
const handleArrayFields = (data) => {
  const arrayFields = ['gallery'];
  
  arrayFields.forEach(field => {
    if (data[field]) {
      if (Array.isArray(data[field])) {
        data[field] = data[field].filter(item => item && item.trim() !== '');
      }
      else if (typeof data[field] === 'string') {
        try {
          const parsed = JSON.parse(data[field]);
          if (Array.isArray(parsed)) {
            data[field] = parsed.filter(item => item && item.trim() !== '');
          }
        } catch (e) {
          data[field] = data[field].trim() ? [data[field].trim()] : [];
        }
      }
    } else {
      data[field] = [];
    }
  });
};
const parseFormDataField = (data, fieldName) => {
  if (data[fieldName] && typeof data[fieldName] === 'string') {
    try {
      data[fieldName] = JSON.parse(data[fieldName]);
    } catch (e) {
      throw new Error(`Invalid ${fieldName} format`);
    }
  }
};
export const listHospitals = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const city = req.query.city || '';
    const state = req.query.state || '';
    const country = req.query.country || '';
    const clinicType = req.query.clinicType || '';
    const typeOfCare = req.query.typeOfCare || '';
    const sortColumn = req.query.sort_column || 'createdAt';
    const sortDirection = req.query.sort_direction === 'desc' ? -1 : 1;
    const department = req.query.department || '';
    const specialty = req.query.specialty || '';
    const minRating = req.query.minRating ? Number(req.query.minRating) : undefined;
    const maxRating = req.query.maxRating ? Number(req.query.maxRating) : undefined;
    const only = req.query.only || '';

    const searchQuery = {
      ...(search && {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { about: { $regex: search, $options: 'i' } },
          { primaryFocus: { $regex: search, $options: 'i' } },
          { 'location.city': { $regex: search, $options: 'i' } },
          { 'location.state': { $regex: search, $options: 'i' } },
          { 'location.country': { $regex: search, $options: 'i' } }
        ]
      }),
      ...(city && { 'location.city': { $regex: city, $options: 'i' } }),
      ...(state && { 'location.state': { $regex: state, $options: 'i' } }),
      ...(country && { 'location.country': { $regex: country, $options: 'i' } }),
      ...(clinicType && { clinicType }),
      ...(typeOfCare && { typeOfCare }),
      ...(department && { 'departments.name': { $regex: department, $options: 'i' } }),
      ...(specialty && { 'departments.doctors.specialties': { $regex: specialty, $options: 'i' } }),
      ...((minRating !== undefined || maxRating !== undefined) && {
        googleReviewsRating: {
          ...(minRating !== undefined ? { $gte: minRating } : {}),
          ...(maxRating !== undefined ? { $lte: maxRating } : {})
        }
      })
    };

    const allowedSortColumns = ['createdAt', 'updatedAt', 'googleReviewsRating', 'rating', 'totalDoctors', 'name'];
    const safeSortColumn = allowedSortColumns.includes(sortColumn) ? sortColumn : 'createdAt';
    const cardProjection = {
      name: 1,
      location: 1,
      rating: 1,
      googleReviewsRating: 1,
      userScore: 1,
      foundedYear: 1,
      totalPatients: 1,
      totalUnits: 1,
      totalDoctors: 1,
      clinicType: 1,
      typeOfCare: 1,
      mainImage: 1,
      gallery: 1,
      createdAt: 1
    };

    const projection = only === 'card' ? cardProjection : undefined;

    const hospitals = await Hospital.find(searchQuery, projection)
      .sort({ [safeSortColumn]: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Hospital.countDocuments(searchQuery);

    res.status(200).json({
      success: true,
      data: hospitals,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
export const getHospitalById = async (req, res) => {
  try {
    const { id } = req.params;
    const hospital = await Hospital.findById(id).lean();

    if (!hospital) return res.status(404).json({ success: false, error: 'Hospital not found' });
    if (req.query.view === 'details') {
      const primaryFocusTags = Array.isArray(hospital.primaryFocus)
        ? hospital.primaryFocus
        : (typeof hospital.primaryFocus === 'string'
            ? hospital.primaryFocus.split(',').map((s) => s.trim()).filter(Boolean)
            : []);

      const specialties = Array.isArray(hospital.departments)
        ? [...new Set(hospital.departments.map((d) => d?.name).filter(Boolean))]
        : [];

      const doctors = Array.isArray(hospital.departments)
        ? hospital.departments.flatMap((d) =>
            (d.doctors || []).map((doc) => ({
              name: doc.name,
              specialties: doc.specialties || [],
              department: d.name
            }))
          )
        : [];

      const details = {
        hero: {
          mainImage: hospital.mainImage || (Array.isArray(hospital.gallery) ? hospital.gallery[0] : undefined),
          gallery: hospital.gallery || []
        },
        overview: {
          rating: hospital.rating || 0,
          googleReviewsRating: hospital.googleReviewsRating || 0,
          userScore: hospital.userScore || 0,
          foundedYear: hospital.foundedYear || 0,
          totalPatients: hospital.totalPatients || 0,
          totalUnits: hospital.totalUnits || 0,
          sizeAndCapacity: hospital.sizeAndCapacity || {},
          clinicType: hospital.clinicType || '',
          typeOfCare: hospital.typeOfCare || '',
          ageGroup: hospital.ageGroup || '',
          totalDoctors: hospital.totalDoctors || 0
        },
        about: hospital.about || '',
        primaryFocusTags,
        specialties,
        doctors,
        location: hospital.location || {}
      };

      return res.status(200).json({ success: true, data: { hospital, details } });
    }

    res.status(200).json({ success: true, data: hospital });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
export const createHospital = async (req, res) => {
  try {
    const data = req.body;
    
    if (req.savedFiles?.mainImage) {
      data.mainImage = req.savedFiles.mainImage;
    } else {
      delete data.mainImage;
    }
    if (req.savedFiles?.gallery) {
      const galleryImages = Array.isArray(req.savedFiles.gallery)
        ? req.savedFiles.gallery
        : [req.savedFiles.gallery];
      data.gallery = galleryImages;
    }
    
    handleArrayFields(data);
    try {
      parseFormDataField(data, 'location');
      parseFormDataField(data, 'sizeAndCapacity');
      parseFormDataField(data, 'departments');
      // Parse multi-selects sent as JSON strings
      parseFormDataField(data, 'clinicType');
      parseFormDataField(data, 'typeOfCare');
      parseFormDataField(data, 'ageGroup');
      // New structured fields
      parseFormDataField(data, 'featureAndFacts');
      parseFormDataField(data, 'faq');
    } catch (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    if (data.departments && Array.isArray(data.departments)) {
      data.totalDoctors = calculateTotalDoctors(data.departments);
    }
    // Normalize multi-selects to comma-separated strings for display
    if (Array.isArray(data.clinicType)) data.clinicType = data.clinicType.join(', ');
    if (Array.isArray(data.typeOfCare)) data.typeOfCare = data.typeOfCare.join(', ');
    if (Array.isArray(data.ageGroup)) data.ageGroup = data.ageGroup.join(', ');
    if (Array.isArray(data.primaryFocus)) {
      data.primaryFocus = data.primaryFocus.join(', ');
    }

    const hospital = new Hospital(data);
    await hospital.save();

    const primaryFocusTags = Array.isArray(hospital.primaryFocus)
      ? hospital.primaryFocus
      : (typeof hospital.primaryFocus === 'string'
          ? hospital.primaryFocus.split(',').map((s) => s.trim()).filter(Boolean)
          : []);

    res.status(201).json({ success: true, message: 'Hospital created successfully', data: { ...hospital.toObject(), primaryFocusTags } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
export const updateHospital = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    const currentHospital = await Hospital.findById(id);
    if (!currentHospital) return res.status(404).json({ success: false, error: 'Hospital not found' });
    if (req.savedFiles?.mainImage) {
      data.mainImage = req.savedFiles.mainImage;
    } else if (data.mainImage === '{}' || (typeof data.mainImage === 'object' && Object.keys(data.mainImage).length === 0)) {
      delete data.mainImage;
    }
    if (req.savedFiles?.gallery) {
      const newGallery = Array.isArray(req.savedFiles.gallery)
        ? req.savedFiles.gallery
        : [req.savedFiles.gallery];
      const existingGallery = Array.isArray(currentHospital.gallery) ? currentHospital.gallery : [];
      data.gallery = [...existingGallery, ...newGallery];
    } else if (!data.gallery) {
      data.gallery = Array.isArray(currentHospital.gallery) ? currentHospital.gallery : [];
    }
    const arrayFields = ['gallery'];
    arrayFields.forEach(field => {
      if (data[field] && field !== 'gallery') {
        if (Array.isArray(data[field])) {
          data[field] = data[field].filter(item => item && item.trim() !== '');
        } else if (typeof data[field] === 'string') {
          try {
            const parsed = JSON.parse(data[field]);
            if (Array.isArray(parsed)) {
              data[field] = parsed.filter(item => item && item.trim() !== '');
            }
          } catch (e) {
            data[field] = data[field].trim() ? [data[field].trim()] : [];
          }
        }
      }
    });
    try {
      parseFormDataField(data, 'location');
      parseFormDataField(data, 'sizeAndCapacity');
      parseFormDataField(data, 'departments');
      // Parse multi-selects sent as JSON strings
      parseFormDataField(data, 'clinicType');
      parseFormDataField(data, 'typeOfCare');
      parseFormDataField(data, 'ageGroup');
      // New structured fields
      parseFormDataField(data, 'featureAndFacts');
      parseFormDataField(data, 'faq');
    } catch (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    if (data.departments && Array.isArray(data.departments)) {
      data.totalDoctors = calculateTotalDoctors(data.departments);
    }
    // Normalize multi-selects to comma-separated strings for display
    if (Array.isArray(data.clinicType)) data.clinicType = data.clinicType.join(', ');
    if (Array.isArray(data.typeOfCare)) data.typeOfCare = data.typeOfCare.join(', ');
    if (Array.isArray(data.ageGroup)) data.ageGroup = data.ageGroup.join(', ');
    if (Array.isArray(data.primaryFocus)) {
      data.primaryFocus = data.primaryFocus.join(', ');
    }
    
    const hospital = await Hospital.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!hospital) return res.status(404).json({ success: false, error: 'Hospital not found' });
    
    const primaryFocusTags = Array.isArray(hospital.primaryFocus)
      ? hospital.primaryFocus
      : (typeof hospital.primaryFocus === 'string'
          ? hospital.primaryFocus.split(',').map((s) => s.trim()).filter(Boolean)
          : []);

    res.status(200).json({ success: true, message: 'Hospital updated successfully', data: { ...hospital.toObject(), primaryFocusTags } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
export const deleteHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) return res.status(404).json({ success: false, error: 'Hospital not found' });
    
    res.status(200).json({ success: true, message: 'Hospital deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};



export default {
  listHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital
};