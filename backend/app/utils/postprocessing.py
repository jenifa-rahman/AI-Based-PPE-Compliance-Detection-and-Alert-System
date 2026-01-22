import numpy as np

class_mapping = {
    0: "helmet",
    1: "vest",
    2: "boots",
    3: "none",
    4: "person",
    5: "no_helmet",
    6: "no_boots"
}

def nms(boxes, scores, iou_thresh=0.5):
    idxs = scores.argsort()[::-1]
    keep = []
    while idxs.size:
        curr = idxs[0]
        keep.append(curr)
        rest = idxs[1:]
        if not rest.size: break
        x1 = np.maximum(boxes[curr,0], boxes[rest,0])
        y1 = np.maximum(boxes[curr,1], boxes[rest,1])
        x2 = np.minimum(boxes[curr,2], boxes[rest,2])
        y2 = np.minimum(boxes[curr,3], boxes[rest,3])
        inter = np.maximum(0, x2-x1) * np.maximum(0, y2-y1)
        area1 = (boxes[curr,2]-boxes[curr,0])*(boxes[curr,3]-boxes[curr,1])
        area2 = (boxes[rest,2]-boxes[rest,0])*(boxes[rest,3]-boxes[rest,1])
        iou = inter / (area1 + area2 - inter + 1e-7)
        idxs = rest[iou < iou_thresh]
    return keep

def run_postprocess(pred, ratio, pad):
    boxes = pred[:, :4]
    scores = pred[:, 4:]
    cls_ids = np.argmax(scores, axis=1)
    cls_scores = np.max(scores, axis=1)

    mask = cls_scores > 0.25
    boxes = boxes[mask]
    cls_ids = cls_ids[mask]
    cls_scores = cls_scores[mask]

    boxes_xyxy = boxes.copy()
    boxes_xyxy[:,0] = boxes[:,0] - boxes[:,2]/2
    boxes_xyxy[:,1] = boxes[:,1] - boxes[:,3]/2
    boxes_xyxy[:,2] = boxes[:,0] + boxes[:,2]/2
    boxes_xyxy[:,3] = boxes[:,1] + boxes[:,3]/2

    boxes_xyxy[:,[0,2]] -= pad[0]
    boxes_xyxy[:,[1,3]] -= pad[1]
    boxes_xyxy /= ratio

    keep = nms(boxes_xyxy, cls_scores, 0.5)
    cls_ids = cls_ids[keep]
    cls_scores = cls_scores[keep]

    mapped = [class_mapping[c] for c in cls_ids]

    person = "person" in mapped
    helmet = "helmet" in mapped and "no_helmet" not in mapped
    vest   = "vest" in mapped
    boots  = "boots" in mapped and "no_boots" not in mapped

    if not person:
        status = "NO_PERSON"
        alerts = ["No Person Detected"]
    else:
        worn = int(helmet)+int(vest)+int(boots)
        if worn == 3: status = "FULL_PPE"
        elif worn >= 1: status = "PARTIAL_PPE"
        else: status = "NO_PPE"
        alerts = []
        if not helmet: alerts.append("Helmet Missing")
        if not vest: alerts.append("Vest Missing")
        if not boots: alerts.append("Boots Missing")

    detection_output = [
        {"class": class_mapping[c], "confidence": float(s)}
        for c,s in zip(cls_ids, cls_scores)
        if class_mapping[c] != "none"
    ]

    return status, alerts, detection_output, (helmet, vest, boots)