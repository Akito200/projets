import sys, subprocess, math
sys.path.insert(0, __import__('os').path.dirname(__file__))
import liquid, numpy as np
W, H, FPS, SEC = 1280, 720, 24, 12
out = sys.argv[1]
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
n = FPS * SEC
for i in range(n):
    fr = liquid.render(W, H, i / n, 'amber', seed=3, scale=3.0, warp=0.5, gloss=1.0)
    pr.stdin.write(fr.tobytes())
pr.stdin.close(); pr.wait()
print('done', n, 'frames')
