import cv2
import numpy as np

def letterbox(img, new_size=640, color=(114,114,114)):
    img = np.array(img)
    h0, w0 = img.shape[:2]
    r = min(new_size / h0, new_size / w0)
    new_unpad = (int(w0*r), int(h0*r))

    img_resized = cv2.resize(img, new_unpad, interpolation=cv2.INTER_LINEAR)

    dw, dh = new_size - new_unpad[0], new_size - new_unpad[1]
    dw /= 2
    dh /= 2

    top, bottom = int(dh), int(dh)
    left, right = int(dw), int(dw)

    img_padded = cv2.copyMakeBorder(img_resized, top, bottom, left, right, cv2.BORDER_CONSTANT, value=color)
    return img_padded, r, (left, top)
