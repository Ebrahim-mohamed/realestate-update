# Renders check_240.mp4: every frame with the traced outlines on top. Run from this folder:
#   python3 check_video.py <folder with CineCameraActor2100xx.png>
import sys,os,cv2,subprocess
import ovl
src=sys.argv[1]; os.makedirs('_chk',exist_ok=True)
for t in range(240):
    im=cv2.imread(os.path.join(src,f'CineCameraActor{210000+t}.png'))
    cv2.imwrite(f'_chk/{t:03d}.jpg',cv2.resize(ovl.over(t,im),(1280,720),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,85])
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i','_chk/%03d.jpg','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','check_240.mp4'],check=True)
print('wrote check_240.mp4')
