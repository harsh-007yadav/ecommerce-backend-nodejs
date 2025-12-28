const CustomError = require('./../utils/CustomError')




const castErrorHandler = (err) => {   // Handling invalid id error
    const msg = `Invalid value ${err.value} for field ${err.path}!`;
    return new CustomError(msg, 400);
};




module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';
   if(err.name == 'CastError'){
        err = castErrorHandler(err);
    }


  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

