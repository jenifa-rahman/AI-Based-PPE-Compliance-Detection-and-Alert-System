import onnxruntime as ort
import numpy as np

print("🔍 Loading ONNX model...")
session = ort.InferenceSession("models/ppe_best.onnx", providers=["CPUExecutionProvider"])

inp = session.get_inputs()[0]
print("📌 Model Input:", inp.name, inp.shape)

dummy = np.random.rand(1, 3, 640, 640).astype(np.float32)
out = session.run(None, {inp.name: dummy})

for i, o in enumerate(session.get_outputs()):
    print(f"📌 Output {i}: {o.name}")

pred = out[0]
print("📦 Output Shape:", pred.shape)
