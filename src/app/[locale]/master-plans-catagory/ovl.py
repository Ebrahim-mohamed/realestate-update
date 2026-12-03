import sys,re,json,numpy as np,cv2,os
sys.path.insert(0,'.'); import trace_orbit as T
d,W,H,K,names,O,I=T.load('etala_scene.json')
cols=np.random.RandomState(3).randint(60,255,(len(names)+1,3)).astype(np.uint8)
def over(t,img,w=1920,h=1080):
    lab=T.label_map(d,W,H,K,O,I,t,240); lab=cv2.resize(lab,(w,h),interpolation=cv2.INTER_NEAREST)
    out=img.copy(); m=lab>0; out[m]=(0.55*img[m]+0.45*cols[lab[m]]).astype(np.uint8)
    for i in range(len(names)):
        cs,_=cv2.findContours((lab==i+1).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(out,cs,-1,(255,255,255),2)
        if cs:
            c=max(cs,key=cv2.contourArea); x,y,ww,hh=cv2.boundingRect(c)
            cv2.putText(out,names[i],(x+ww//2-28,y+18),0,0.6,(20,20,20),4); cv2.putText(out,names[i],(x+ww//2-28,y+18),0,0.6,(255,255,255),1)
    cv2.putText(out,f'frame {t}',(30,60),0,1.6,(0,0,255),4); return out
if __name__=='__main__':
    U='/mnt/user-data/uploads/Downloads/_etala240/'
    ts=[int(x) for x in sys.argv[1].split(',')]
    tiles=[over(t,cv2.imread(U+f'f{t:03d}.jpg')) for t in ts]
    while len(tiles)%3: tiles.append(np.zeros_like(tiles[0]))
    s=np.vstack([np.hstack(tiles[i:i+3]) for i in range(0,len(tiles),3)])
    cv2.imwrite(sys.argv[2],cv2.resize(s,None,fx=0.33,fy=0.33,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,82])
