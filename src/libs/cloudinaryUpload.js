const cloudinary = require('../config/cloudinary');

function uploadToCloudinary(file, businessId, entityType) {
  return new Promise((resolve, reject) => {

    const folderBase = `interbeaut/businesses/${businessId}`;

    let folder;

    if (entityType === 'PRODUCT') {
      folder = `${folderBase}/products`;
    }

    if (entityType === 'SERVICE') {
      folder = `${folderBase}/services`;
    }

    if (entityType === 'BUSINESS') {
      folder = `${folderBase}/logo`;
    }

    if (!folder) {
      return reject(new Error('Tipo de entidad inválido para Cloudinary'));
    }


    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );


    stream.end(file.buffer);
  });
}


module.exports = {
  uploadToCloudinary,
};