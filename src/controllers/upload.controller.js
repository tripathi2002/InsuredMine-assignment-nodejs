const { Worker } = require('worker_threads');
const path = require('path');

exports.uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File is required' });
  }

  const worker = new Worker(
    path.join(__dirname, '../workers/upload.worker.js'),
    {
      workerData: {
        filePath: req.file.path
      }
    }
  );

  const sendResponse = (status, body) => {
    if (!res.headersSent) {
      res.status(status).json(body);
    }
  };

  worker.on('message', (result) => {
    if (result.success) {
      sendResponse(200, { message: 'File processed successfully' });
    } else {
      sendResponse(500, { error: result.error });
    }
  });

  worker.on('error', (err) => {
    sendResponse(500, { error: err.message });
  });

  worker.on('exit', (code) => {
    if (code !== 0) {
      console.error(`Worker exited with code ${code}`);
      sendResponse(500, { error: `Upload worker exited with code ${code}` });
    }
  });
};
