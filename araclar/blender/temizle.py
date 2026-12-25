# Pişirme kumlanmasını temizler (kenarları koruyan yerel olmayan ortalama).
import sys,glob,os,cv2
from concurrent.futures import ThreadPoolExecutor
K,H=sys.argv[1:3]; cv2.setNumThreads(3); os.makedirs(H,exist_ok=True)
def t(f): cv2.imwrite(os.path.join(H,os.path.basename(f)),cv2.fastNlMeansDenoisingColored(cv2.imread(f),None,9,9,5,15)); print(os.path.basename(f),flush=True)
L=sys.argv[3:] or [f for f in glob.glob(K+'/*_kabuk.png')+glob.glob(K+'/*_esya.png')]
with ThreadPoolExecutor(4) as e: list(e.map(t,L))
