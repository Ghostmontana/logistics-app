#!/usr/bin/env python
import struct, zlib

width = 1
height = 1

def crc(chunk):
    return zlib.crc32(chunk) & 0xffffffff

buf = b'\x89PNG\r\n\x1a\n'
IHDR = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
buf += b'IHDR' + IHDR + struct.pack('>I', crc(IHDR))

# IDAT - minimal compressed pixel data for 1x1 transparent
idat_data = b'\x00\x00\x00\x01\xff\x03\xf1'
compressed = zlib.compress(idat_data)
buf += b'IDAT' + compressed + struct.pack('>I', crc(compressed))

buf += b'IEND\xae\x60\xba\x8e'

with open(r'C:\Users\emman\OneDrive\Desktop\mobile apps\logistics app\project\frontend\assets\banner-design.png', 'wb') as f:
    f.write(buf)

print('banner-design.png created successfully')