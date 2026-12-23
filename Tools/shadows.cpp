// Sun-space orthographic depth, +X and +Z towards sun. Writes byte runs.
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <algorithm>
using namespace std;
const int N=2048;
unsigned char depth[N*N];
struct Vec{float x,y,z;};
int main(int argc,char** argv){
 if(argc!=4)return 2;
 FILE *src=fopen(argv[1],"rb");if(!src)return 3;
 fseek(src,10*atoi(argv[2]),SEEK_SET);
 for(int i=0;i<atoi(argv[3]);i+=3){
  Vec p[3];
  for(auto &v:p){
   int16_t k[5];if(fread(k,2,5,src)!=5)return 4;
   float h=k[1]/256.f;
   v={(k[0]/256.f-.4f*h)*10+N/2,h,(k[2]/256.f-1.6f*h)*10+N/2};
  }
  auto a=p[0],b=p[1],c=p[2];
  float maxY=max({a.y,b.y,c.y});if(maxY<.17f)continue;
  float det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
  if(abs(det)<.001f)continue;
  for(int z=max(0,(int)floor(min({a.z,b.z,c.z})));z<min(float(N),max({a.z,b.z,c.z}));z++)
   for(int x=max(0,(int)floor(min({a.x,b.x,c.x})));x<min(float(N),max({a.x,b.x,c.x}));x++){
    float s=((b.z-c.z)*(x+.5f-c.x)+(c.x-b.x)*(z+.5f-c.z))/det;
    float t=((c.z-a.z)*(x+.5f-c.x)+(a.x-c.x)*(z+.5f-c.z))/det;
    if(min({s,t,1-s-t})<0)continue;
    int d=round((s*a.y+t*b.y+(1-s-t)*c.y)*8);
    depth[z*N+x]=max(int(depth[z*N+x]),min(d,255));
   }
 }
 for(int i=0;i<N*N;){
  int j=i+1;while(j<N*N && j-i<255 && depth[j]==depth[i])j++;
  putchar(j-i);putchar(depth[i]);i=j;
 }
}
