const { google } = require('googleapis');
const Store = require('../models/Store');
const Order = require('../models/Order');

async function initializeClientSheet(storeId, googleSheetsConfig) {
    const { clientEmail, privateKey, storeName } = googleSheetsConfig;

    if (!clientEmail || !privateKey) {
        throw new Error("بيانات التوثيق مفقودة!");
    }

    const auth = new google.auth.JWT({
        email: clientEmail,
        key: privateKey.replace(/\\n/g, '\n'),
        scopes: [
            'https://www.googleapis.com/auth/spreadsheets',
            'https://www.googleapis.com/auth/drive',
        ]
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const drive = google.drive({ version: 'v3', auth });

    try {
        await auth.authorize();
        console.log("تم التوثيق بنجاح");

        const allOrders = await Order.find({ store: storeId });

        // ✅ إنشاء الملف عبر Drive
        const newFile = await drive.files.create({
            requestBody: {
                name: `Next Commerce Orders - ${storeName}`,
                mimeType: 'application/vnd.google-apps.spreadsheet',
            },
            fields: 'id',
        });

        const spreadsheetId = newFile.data.id;
        console.log("تم إنشاء الملف، ID:", spreadsheetId);

        const rows = allOrders.map(order => [
            order._id.toString(),
            order.name || 'N/A',
            order.total || 0,
            order.createdAt ? order.createdAt.toISOString() : ''
        ]);

        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: 'Sheet1!A1',
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [
                    ['Order ID', 'Customer', 'Amount', 'Date'],
                    ...rows
                ],
            },
        });

        await Store.updateOne(
            { _id: storeId },
            {
                $set: {
                    "googleSheetsConfig.spreadsheetId": spreadsheetId,
                    "googleSheetsConfig.active": true
                }
            }
        );

        return { success: true, spreadsheetId };

    } catch (error) {
        console.error("خطأ:", error.message);
        throw error;
    }
}

module.exports = initializeClientSheet;