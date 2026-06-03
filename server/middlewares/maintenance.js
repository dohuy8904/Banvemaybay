import Setting from '../models/Setting.js';

export const maintenanceMiddleware = async (
  req,
  res,
  next
) => {
  try {

    const url = req.originalUrl;

    // =========================
    // BYPASS API
    // =========================
   const bypassRoutes = [
  '/api/admin',
  '/api/auth',
  '/api/system',
  '/api/promotions',
  '/api/admin/settings' // 👈 THÊM DÒNG NÀY
];

    const isBypass = bypassRoutes.some(route =>
      url.startsWith(route)
    );

    if (isBypass) {
      return next();
    }

    // =========================
    // GET SYSTEM SETTING
    // =========================
   const setting = await Setting.findOne({ type: 'system' });

    const isMaintenance =
      setting?.maintenance_mode === true;

    // =========================
    // MAINTENANCE MODE
    // =========================
    if (isMaintenance) {

      // API response
      if (url.startsWith('/api')) {
        return res.status(503).json({
          success: false,
          maintenance: true,
          message:
            'Hệ thống đang bảo trì. Vui lòng quay lại sau.'
        });
      }

      // normal request
      return res.status(503).send(`
        <html>
          <head>
            <title>Maintenance</title>
            <style>
              body{
                background:#0f172a;
                color:white;
                display:flex;
                justify-content:center;
                align-items:center;
                height:100vh;
                font-family:Arial;
                text-align:center;
              }
              h1{
                font-size:48px;
                margin-bottom:10px;
              }
              p{
                color:#94a3b8;
              }
            </style>
          </head>
          <body>
            <div>
              <h1>🔧 Đang bảo trì</h1>
              <p>Hệ thống đang được nâng cấp.</p>
              <p>Vui lòng quay lại sau.</p>
            </div>
          </body>
        </html>
      `);
    }

    next();

  } catch (err) {

    console.error(
      'Maintenance middleware error:',
      err
    );

    next();
  }
};