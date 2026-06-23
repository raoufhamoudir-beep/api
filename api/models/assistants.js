const mongoose = require('mongoose');

 


const assistantsSchema = new mongoose.Schema( {
        name: String,
        store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },  
        workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        permission: {
            addOrders: { type: Boolean, default: false },
            orders:    { type: Boolean, default: false },
            products:  { type: Boolean, default: false },
            store:     { type: Boolean, default: false },
        },
        money: { type: Number, default: 0 },
        ordersTaken: { type: Number, default: 0 },          
        confirmedOrders: { type: Number, default: 0 },
        cancelledOrders: { type: Number, default: 0 },
        products: [ ],
        status: { type: String,   default: 'active' }
    }, {
    timestamps: true
});

const Assistants = mongoose.model('Assistants', assistantsSchema);

module.exports = Assistants;