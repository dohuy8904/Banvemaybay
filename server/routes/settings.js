import express from 'express';
import Setting from '../models/Setting.js';

const router = express.Router();


// ==========================
// GET SETTINGS
// ==========================
router.get('/', async (req, res) => {
  try {
    let setting = await Setting.findOne();

    if (!setting) {
      setting = await Setting.create({});
    }

    res.json(setting);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Server error',
    });
  }
});


// ==========================
// UPDATE SETTINGS
// ==========================
router.put('/', async (req, res) => {
  try {
    console.log(req.body);

    let setting = await Setting.findOne();

    const updateData = {
      app_name:
        req.body.app_name || 'AirPass',

      contact_email:
        req.body.contact_email ||
        'support@airpass.vn',

      service_fee: Number(
        req.body.service_fee || 5
      ),

      maintenance_mode:
        req.body.maintenance_mode === true,
    };

    // create first
    if (!setting) {
      setting = await Setting.create(
        updateData
      );
    } else {
      setting =
        await Setting.findByIdAndUpdate(
          setting._id,
          updateData,
          {
            new: true,
            runValidators: true,
          }
        );
    }

    res.json(setting);
  } catch (err) {
    console.error(
      'UPDATE SETTINGS ERROR:',
      err
    );

    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
});


// ==========================
// GET MAINTENANCE STATUS
// ==========================
router.get('/maintenance', async (req, res) => {
  try {
    const setting = await Setting.findOne();

    res.json({
      maintenance_mode: setting?.maintenance_mode || false,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      maintenance_mode: false,
    });
  }
});

export default router;