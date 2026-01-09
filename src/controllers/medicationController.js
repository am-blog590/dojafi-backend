import { Medication, Reminder } from '../models/index.js';

/**
 * Get all medications for current user
 * GET /api/medications
 */
export const getAll = async (req, res, next) => {
  try {
    const medications = await Medication.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: Reminder,
          as: 'reminders',
          where: { isActive: true },
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: { medications },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single medication
 * GET /api/medications/:id
 */
export const getOne = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: [
        {
          model: Reminder,
          as: 'reminders',
        },
      ],
    });

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Médicament non trouvé.',
      });
    }

    res.json({
      success: true,
      data: { medication },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new medication
 * POST /api/medications
 */
export const create = async (req, res, next) => {
  try {
    const { name, dosage, form, instructions, startDate, endDate, color } = req.body;

    const medication = await Medication.create({
      userId: req.userId,
      name,
      dosage,
      form,
      instructions,
      startDate,
      endDate,
      color,
    });

    res.status(201).json({
      success: true,
      message: 'Médicament ajouté avec succès.',
      data: { medication },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a medication
 * PUT /api/medications/:id
 */
export const update = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Médicament non trouvé.',
      });
    }

    const { name, dosage, form, instructions, startDate, endDate, isActive, color } = req.body;

    await medication.update({
      name: name || medication.name,
      dosage: dosage || medication.dosage,
      form: form || medication.form,
      instructions: instructions !== undefined ? instructions : medication.instructions,
      startDate: startDate || medication.startDate,
      endDate: endDate !== undefined ? endDate : medication.endDate,
      isActive: isActive !== undefined ? isActive : medication.isActive,
      color: color || medication.color,
    });

    res.json({
      success: true,
      message: 'Médicament mis à jour.',
      data: { medication },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a medication
 * DELETE /api/medications/:id
 */
export const remove = async (req, res, next) => {
  try {
    const medication = await Medication.findOne({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Médicament non trouvé.',
      });
    }

    await medication.destroy();

    res.json({
      success: true,
      message: 'Médicament supprimé.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get active medications count
 * GET /api/medications/stats
 */
export const getStats = async (req, res, next) => {
  try {
    const totalMedications = await Medication.count({
      where: { userId: req.userId },
    });

    const activeMedications = await Medication.count({
      where: {
        userId: req.userId,
        isActive: true,
      },
    });

    res.json({
      success: true,
      data: {
        totalMedications,
        activeMedications,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAll,
  getOne,
  create,
  update,
  remove,
  getStats,
};
