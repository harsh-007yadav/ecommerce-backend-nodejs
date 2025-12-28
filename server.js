const NodeCache = require('node-cache');
const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authroutes = require('./routes/authroutes');
const userroutes = require('./routes/user');
const productroutes = require('./routes/productroute');
const cartrotues = require('./routes/cartRoutes')
const orderroutes = require('./routes/orderroutes')
const morgan = require('morgan');
const globalErrorHandler = require('./middlewares/globalErrorHandler');

dotenv.config();

const app = express();

app.use(express.json());

const port = process.env.PORT || 5000;
const APIURL = process.env.API_URL;

app.use(`${APIURL}/auth`, authroutes);
app.use(`${APIURL}/user`, userroutes);
app.use(`${APIURL}/product`, productroutes);
app.use(`${APIURL}/cart`, cartrotues);
app.use(`${APIURL}/order`, orderroutes);



app.use(globalErrorHandler);
app.use(morgan('dev'))

connectDB();

const nodecache = new NodeCache();
module.exports.nodecache = nodecache;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
