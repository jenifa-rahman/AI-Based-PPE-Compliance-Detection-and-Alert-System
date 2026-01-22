import onnxruntime as ort
import numpy as np
from PIL import Image
import io
import cv2
from app.utils.preprocessing import letterbox
from app.utils.postprocessing import run_postprocess

class PPEDetector:
    def __init__(self, model_path: str):
        self.session = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])

    def predict(self, img_bytes: bytes):
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        img_lb, ratio, pad = letterbox(img, 640)

        img_in = img_lb.astype(np.float32) / 255.0
        img_in = np.transpose(img_in, (2,0,1))[None,:,:,:]

        pred = self.session.run(None, {self.session.get_inputs()[0].name: img_in})[0]
        pred = pred.squeeze(0).transpose(1,0)

        return run_postprocess(pred, ratio, pad)
