set -eu
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -i Motion.mp4 -t 2 -c:v libx264 -crf 16 -movflags +faststart Walk.mp4
ffmpeg -loglevel error -y -ss 2 -i Motion.mp4 -c:v libx264 -crf 16 -movflags +faststart Sit.mp4
ffmpeg -loglevel error -y -stream_loop 1 -i Walk.mp4 -i Sit.mp4 -filter_complex "[0:v][1:v]hstack=shortest=1,scale=720:480:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3" -loop 0 Motion.gif
for video in Walk.mp4 Sit.mp4 Motion.mp4 Motion.gif; do
 ffprobe -v error -show_entries stream=width,height,duration,nb_frames -of csv "$video"
done
