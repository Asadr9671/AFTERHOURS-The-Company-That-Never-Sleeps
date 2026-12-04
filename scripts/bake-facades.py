"""Rectify the user-supplied architectural rendering into floor textures."""
from pathlib import Path
import cv2
import numpy as np
root = Path(__file__).resolve().parents[1]
photo = cv2.imread(str(root / "images/Individual-scenes/collection-04/daytime-building.png"))
# Corresponding left, corner and right sill elevations, from street to roof.
levels = [(424,457,381),(358,382,315),(290,314,253),(224,245,193),(159,176,133),(94,108,72)]
for floor in range(5):
    bottom, top = levels[floor:floor+2]
    for name, left, right, a, b in [("front",88,346,0,1),("side",346,442,1,2)]:
        src = np.float32([(left,top[a]),(right,top[b]),(right,bottom[b]),(left,bottom[a])])
        dst = np.float32([(0,0),(383,0),(383,127),(0,127)])
        tex = cv2.warpPerspective(photo,cv2.getPerspectiveTransform(src,dst),(384,128))
        cv2.imwrite(str(root/f"public/assets/{name}-{floor}.webp"),tex,[cv2.IMWRITE_WEBP_QUALITY,92])
