[Home](https://basement.studio/)

[Services](https://basement.studio/services)

[Showcase](https://basement.studio/showcase)(25)

[People](https://basement.studio/people)

[Blog](https://basement.studio/blog)(27)

[Lab](https://basement.studio/lab)

Contact Us

Menu

Close \[ESC\]

# Creating Daylight \| The Shadows

[Blog](https://basement.studio/blog#list)

Development

May 31, 2024Matías Gonzalez, Matías Perez

[Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-shadows)[Share on X](https://twitter.com/intent/tweet?text=Check%20out%20%22Creating%20Daylight%20%7C%20The%20Shadows%22%20from%20%40basementstudio%20&url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-shadows)

* * *

Ever wondered how we created those lifelike shadows on Daylight's website? Here we break down the secrets of our shadow rendering process.

Alright, let's dive in! Our latest project for [Daylight](https://daylightcomputer.com/) is live, and it's not just another website—it's our bread and butter. We aimed to create something that feels cozy, calm, and natural. From shaders to optimization, we’ve got it all. And if you’re curious, you can peek behind the curtain by visiting the debug view at [Daylight Computer Debug](https://www.notion.so/ff7054ebd21d4bab9afb4005721329e4?pvs=21). Once there, press “o” to enter the Orbit Camera.

Okay, there is a lot to unpack here. Be patient. We'll do three posts to shed light on the tricks we used. We know you want everything at once, but good things take time, right? The topic of the day: Rendering soft shadows.

## Why

Early in the project, we aimed to make a calm, warm, and natural site. We experimented with different approaches to achieve that, but the aha moment came when one of the designers created this draft:

![Image showing the shadows idea](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F__proxy%2FeyJhbGciOiJIUzI1NiJ9.eyJvcmlnaW5VcmwiOiJodHRwczovLzIwMjIuYmFzZW1lbnQuc3R1ZGlvL19uZXh0L2ltYWdlP3VybD1odHRwcyUzQSUyRiUyRnd3dy5kYXRvY21zLWFzc2V0cy5jb20lMkY2MjA5OSUyRjE3MTcxODIwMzAtdW50aXRsZWQucG5nJnc9Mzg0MCZxPTEwMCIsInJlcG9JZCI6IlJ1VTBjMHZ6b1lKbTlMSkpXTUhlRSJ9.CEYAPNJ_nJqkbh7UvxEUCwgubSXmH1VV3uf6DqraE9g.png%26w%3D3840%26q%3D100&w=3840&q=75)

The images and background interacting with the shadow created the illusion that the image “was there,” like we saw a wall with pictures. It made perfect sense since the whole idea of the product is for you to read using natural light.

## OGL

Since we only wanted to add soft shadows, we chose [OGL](https://github.com/oframe/ogl) as our WebGL library. Why? Because It’s lightweight and easy to use, and honestly, we just wanted to try it. To integrate it with React, we added [pmndrs/react-ogl](https://github.com/pmndrs/react-ogl). The API is similar to react-three-fiber, so adopting it was simple for us. However, because it is minimalistic, creating advanced effects requires a bit more effort. The upside is that this gives us complete artistic control.

## Soft shadows algorithm

Currently, OGL does not implement soft shadows, so we had to create our own. During this process, we learned several useful techniques that we would like to share. We began by adding a cube that casts a shadow, which can be done by following the [shadow-maps example](https://oframe.github.io/ogl/examples/?src=shadow-maps.html) on the OGL website.

![Cube shadow](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F__proxy%2FeyJhbGciOiJIUzI1NiJ9.eyJvcmlnaW5VcmwiOiJodHRwczovLzIwMjIuYmFzZW1lbnQuc3R1ZGlvL19uZXh0L2ltYWdlP3VybD1odHRwcyUzQSUyRiUyRnd3dy5kYXRvY21zLWFzc2V0cy5jb20lMkY2MjA5OSUyRjE3MTcxODIxNjEtY3ViZS1zaGFkb3cucG5nJnc9Mzg0MCZxPTEwMCIsInJlcG9JZCI6IlJ1VTBjMHZ6b1lKbTlMSkpXTUhlRSJ9.ZUpqqCyyfF6ClPrwcpIUf-bGDJ8oQEFYf1TsfesMzxI.png%26w%3D3840%26q%3D100&w=3840&q=75)

Then, we started testing how to blur the shadows. At first, we edited the shader and added a Gaussian blur, which created the illusion that the objects were far away.

The effect started to look good, but something was off; real shadows don’t behave that way. In real life, the farther an object is from the surface, the more blurred its shadow appears. Here's a reference image of a real wall with shadows to illustrate this concept:

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F823a68ff616142e05b2b650818b26250%2F6.webp&w=3840&q=75)

To achieve this effect, our shader first needs to know the object's distance from the wall. This is easily done since we can access the distance information during rendering. The darker the pixel, the closer it is to the wall, and that pixel should have less blur. Here is an example of what the light’s camera from the daylight “sees”:

![image showing shadows](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F__proxy%2FeyJhbGciOiJIUzI1NiJ9.eyJvcmlnaW5VcmwiOiJodHRwczovLzIwMjIuYmFzZW1lbnQuc3R1ZGlvL19uZXh0L2ltYWdlP3VybD1odHRwcyUzQSUyRiUyRnd3dy5kYXRvY21zLWFzc2V0cy5jb20lMkY2MjA5OSUyRjE3MTcxODIzOTQtdW50aXRsZWQtMS5wbmcmdz0zODQwJnE9MTAwIiwicmVwb0lkIjoiUnVVMGMwdnpvWUptOUxKSldNSGVFIn0.3TU43UmRh6uyFagwzhGkhlrF_e3gGdvFeWA2MFc7nHA.png%26w%3D3840%26q%3D100&w=3840&q=75)

Here is the same light camera viewed from outside:

![image viewed from outside:](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F__proxy%2FeyJhbGciOiJIUzI1NiJ9.eyJvcmlnaW5VcmwiOiJodHRwczovLzIwMjIuYmFzZW1lbnQuc3R1ZGlvL19uZXh0L2ltYWdlP3VybD1odHRwcyUzQSUyRiUyRnd3dy5kYXRvY21zLWFzc2V0cy5jb20lMkY2MjA5OSUyRjE3MTcxODI0Njctc2NyZWVuc2hvdC0yMDI0LTA1LTMxLWF0LTMtNDYtMzMtcG0ucG5nJnc9Mzg0MCZxPTEwMCIsInJlcG9JZCI6IlJ1VTBjMHZ6b1lKbTlMSkpXTUhlRSJ9.PsfeK48KGkHCabuQH_ZYTjORlApTmMBxIH-5t7_bcLw.png%26w%3D3840%26q%3D100&w=3840&q=75)

## Calculating soft shadows

To simplify the problem, we created this sandbox to play with. The background on the sandbox is a depth map similar to the one above. On this depth map, we have two shapes. A star and a square. The star is closer to the wall than the square, producing a darker color. We added a small stroke to the shapes to make them easy to distinguish:

PreviewConsole

Sandbox - CodeSandbox

**Something went wrong**

/sketch.js: Cannot read properties of undefined (reading 'resizeCanvas') (129:20)

126 \| p.windowResized = () => {
127 \| p.resizeCanvas(p.windowWidth, p.windowHeight);
128 \| offscreenBuffer.resizeCanvas(p.windowWidth, p.windowHeight);
\> 129 \| offscreenCanvas.resizeCanvas(p.windowWidth \* shaderScale, p.windowHeight \* shaderScale);
^
130 \| samplerPos = { x: p.width / 2, y: p.height / 2 };
131 \| rectPos = calculateRectPos(p.width, p.height);
132 \| starPos = calculateStarPos(p.width, p.height);

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

Clean

sketch.js

app.css

App.js

999

1

2

3

4

5

6

7

8

9

10

11

12

13

14

15

16

17

18

19

20

21

22

23

24

25

26

27

28

29

30

31

32

33

34

35

36

37

38

39

40

41

42

43

44

45

46

47

48

49

50

51

52

53

54

55

56

57

58

59

60

61

62

63

64

65

66

67

68

69

70

71

72

73

74

75

76

77

78

79

80

81

82

83

84

85

86

87

88

89

90

91

92

93

94

95

96

97

98

99

100

101

102

103

104

105

106

107

108

109

110

111

112

113

114

115

116

117

118

119

120

121

122

123

124

125

126

127

128

129

130

131

132

133

134

135

136

137

138

139

140

141

142

143

144

145

146

147

148

149

150

151

152

153

154

155

156

157

158

159

160

161

162

163

164

165

166

167

168

169

170

171

172

173

174

175

176

177

178

179

180

181

182

183

184

185

186

187

188

189

190

191

192

193

194

195

196

197

198

199

200

201

202

203

204

205

206

207

208

209

210

211

212

213

214

215

216

217

218

219

220

221

222

223

224

225

exportconstsketch = (p)=>{

constvertexShader = \`

precision mediump float;

attribute vec3 aPosition;

attribute vec2 aTexCoord;

varying vec2 vTexCoord;

void main() {

vTexCoord = aTexCoord;

gl\_Position = vec4(aPosition, 1.0);

}

\`;

constfragmentShader = \`

precision mediump float;

uniform sampler2D uTexture;

uniform float wSize;

varying vec2 vTexCoord;

const int gridSize = 15;

const int gridDivisions = 4;

void main() {

vec2 uv = vTexCoord;

uv.y = 1.0 - uv.y;

int shadowCounter = 0;

for (int i = -gridDivisions; i <= gridDivisions; i++) {

for (int j = -gridDivisions; j <= gridDivisions; j++) {

vec2 offset = vec2(i \* gridSize, j \* gridSize);

vec4 color = texture2D(uTexture, uv + offset / wSize);

if (color.r > 0.0 && color.g == 1.) {

shadowCounter++;

}

}

}

float shadowFactor = float(shadowCounter) / float((gridDivisions \* 2 + 1) \* (gridDivisions \* 2 + 1));

vec3 color = vec3(1. - shadowFactor);

gl\_FragColor = vec4(color, 1.0);

}

\`;

letsamplerPos = {x:0,y:0};

letdragging = false;

letoffsetX,offsetY;

letgrid = \[\];

lettotalIntersecting = 0;

constgridSize = 15;

constgridDivisions = 4;

constcreateSampler = ()=>{

for(leti = -gridDivisions;i <= gridDivisions;i++){

for(letj = -gridDivisions;j <= gridDivisions;j++){

if(i === 0 && j === 0)continue;

grid.push({

position:{x:i \\* gridSize,y:j \\* gridSize},

size:0,

isIntersecting:false,

});

}

}

};

// Star position and size

conststarSize = 150;

letstarPos = {x:0,y:0};

// Rectangle position and size

constrectSize = {width:180,height:180};

letrectPos = {x:0,y:0};

letoffscreenBuffer,shaderProgram,offscreenCanvas;

constcalculateRectPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- rectSize.width / 2 \+ 200,y:canvasHeight / 2 \- rectSize.height / 2 \+ 120};

};

constcalculateStarPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- 100,y:canvasHeight / 2 \- 100};

};

constresultScale = 1/3;

constshaderScale = 1;

p.setup = ()=>{

p.createCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer = p.createGraphics(p.windowWidth,p.windowHeight);

offscreenCanvas = p.createGraphics(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale,p.WEBGL);

shaderProgram = offscreenCanvas.createShader(vertexShader,fragmentShader);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

createSampler();

};

p.mousePressed = ()=>{

dragging = true;

samplerPos = {x:p.mouseX,y:p.mouseY};

offsetX = samplerPos.x \- p.mouseX;

offsetY = samplerPos.y \- p.mouseY;

};

p.mouseDragged = ()=>{

if(dragging){

samplerPos = {x:p.mouseX \+ offsetX,y:p.mouseY \+ offsetY};

}

};

p.mouseReleased = ()=>{

dragging = false;

};

p.windowResized = ()=>{

p.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenCanvas.resizeCanvas(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

};

constshapeFill = (buffer,opacity,isShadowBuffer)=>{

constc = opacity \\* 255;

buffer.fill(c,isShadowBuffer ? 255 : c,c)

}

constdrawShapes = ({buffer,fill,stroke,shadow = false})=>{

// Draw shapes to the off-screen buffer

buffer.background(0);

buffer.noStroke();

// Draw star to the buffer

buffer.push();

fill ? shapeFill(buffer,0.15,shadow) : buffer.noFill();

stroke ? buffer.stroke(255,70) : buffer.noStroke();

buffer.translate(starPos.x,starPos.y);

buffer.beginShape();

for(leti = 0;i < 5;i++){

buffer.vertex(starSize \\* Math.cos((p.TWO\_PI \\* i) / 5),starSize \\* Math.sin((p.TWO\_PI \\* i) / 5));

buffer.vertex(starSize / 2 \\* Math.cos((p.TWO\_PI \\* (i \+ 0.5)) / 5),starSize / 2 \\* Math.sin((p.TWO\_PI \\* (i \+ 0.5)) / 5));

}

buffer.endShape(p.CLOSE);

buffer.pop();

// Draw rectangle to the buffer

fill ? shapeFill(buffer,0.95,shadow) : buffer.noFill();

stroke ? buffer.stroke(255) : buffer.noStroke();

buffer.rectMode(p.CORNER);

buffer.rect(rectPos.x,rectPos.y,rectSize.width,rectSize.height);

}

// Draw draggable square

constdrawSampler = ()=>{

p.rectMode(p.CENTER);

p.fill(

offscreenCanvas.get(samplerPos.x \\* shaderScale,samplerPos.y \\* shaderScale)\[0\],

);

p.stroke(255,77,0);

p.strokeWeight(2);

p.rect(samplerPos.x,samplerPos.y,20,20,2);

}

constdrawGrid = ({onlyWhenIntercepting = false} = {})=>{

p.noStroke();

constinterceptedPoints = grid.filter((point)=>point.isIntersecting);

constnonInterceptedPoints = grid.filter((point)=> !point.isIntersecting);

if(!onlyWhenIntercepting){

nonInterceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(200,20) : p.fill(255,100);

p.ellipse(circleX,circleY,point.size);

});

}

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(0,255,0,point.size \> 170 ? 10 : 50) : p.fill(0,255,0,255);

p.ellipse(circleX,circleY,point.size);

});

p.noFill();

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

p.stroke(0,50);

p.ellipse(circleX,circleY,point.size);

});

}

p.draw = ()=>{

totalIntersecting = grid.filter((point)=>point.isIntersecting).length;

offscreenCanvas.shader(shaderProgram);

drawShapes({

buffer:offscreenBuffer,

fill:true,

stroke:false

})

drawShapes({

buffer:p,

fill:true,

stroke:true

})

};

};

If we were using a program like Figma or Photoshop, we would blur each object separately. But that’s not something we can do here. On a shader, we have to calculate every blurred shadow simultaneously.

Note

Remember, each operation deceived will run for every pixel.

So, how can we solve this problem? One way is to search in areas close to our pixel to see if there is an object that causes a shadow. Let's sample a grid around our pixel to search for objects:

PreviewConsole

Sandbox - CodeSandbox

**Something went wrong**

/sketch.js: Cannot read properties of undefined (reading 'resizeCanvas') (128:20)

125 \| p.windowResized = () => {
126 \| p.resizeCanvas(p.windowWidth, p.windowHeight);
127 \| offscreenBuffer.resizeCanvas(p.windowWidth, p.windowHeight);
\> 128 \| offscreenCanvas.resizeCanvas(p.windowWidth \* shaderScale, p.windowHeight \* shaderScale);
^
129 \| samplerPos = { x: p.width / 2, y: p.height / 2 };
130 \| rectPos = calculateRectPos(p.width, p.height);
131 \| starPos = calculateStarPos(p.width, p.height);

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

Clean

sketch.js

app.css

App.js

999

1

2

3

4

5

6

7

8

9

10

11

12

13

14

15

16

17

18

19

20

21

22

23

24

25

26

27

28

29

30

31

32

33

34

35

36

37

38

39

40

41

42

43

44

45

46

47

48

49

50

51

52

53

54

55

56

57

58

59

60

61

62

63

64

65

66

67

68

69

70

71

72

73

74

75

76

77

78

79

80

81

82

83

84

85

86

87

88

89

90

91

92

93

94

95

96

97

98

99

100

101

102

103

104

105

106

107

108

109

110

111

112

113

114

115

116

117

118

119

120

121

122

123

124

125

126

127

128

129

130

131

132

133

134

135

136

137

138

139

140

141

142

143

144

145

146

147

148

149

150

151

152

153

154

155

156

157

158

159

160

161

162

163

164

165

166

167

168

169

170

171

172

173

174

175

176

177

178

179

180

181

182

183

184

185

186

187

188

189

190

191

192

193

194

195

196

197

198

199

200

201

202

203

204

205

206

207

208

209

210

211

212

213

214

215

216

217

218

219

220

221

222

223

224

225

226

227

228

229

230

231

232

233

234

235

236

237

238

239

240

241

242

243

244

245

246

247

248

249

250

251

252

253

254

255

256

257

258

259

260

261

262

exportconstsketch = (p)=>{

constvertexShader = \`

precision mediump float;

attribute vec3 aPosition;

attribute vec2 aTexCoord;

varying vec2 vTexCoord;

void main() {

vTexCoord = aTexCoord;

gl\_Position = vec4(aPosition, 1.0);

}

\`;

constfragmentShader = \`

precision mediump float;

uniform sampler2D uTexture;

uniform float wSize;

varying vec2 vTexCoord;

const int gridSize = 15;

const int gridDivisions = 4;

void main() {

vec2 uv = vTexCoord;

uv.y = 1.0 - uv.y;

int shadowCounter = 0;

for (int i = -gridDivisions; i <= gridDivisions; i++) {

for (int j = -gridDivisions; j <= gridDivisions; j++) {

vec2 offset = vec2(i \* gridSize, j \* gridSize);

vec4 color = texture2D(uTexture, uv + offset / wSize);

if (color.r > 0.0 && color.g == 1.) {

shadowCounter++;

}

}

}

float shadowFactor = float(shadowCounter) / float((gridDivisions \* 2 + 1) \* (gridDivisions \* 2 + 1));

vec3 color = vec3(1. - shadowFactor);

gl\_FragColor = vec4(color, 1.0);

}

\`;

letsamplerPos = {x:0,y:0};

letdragging = false;

letoffsetX,offsetY;

letgrid = \[\];

lettotalIntersecting = 0;

constgridSize = 15;

constgridDivisions = 4;

constcreateSampler = ()=>{

for(leti = -gridDivisions;i <= gridDivisions;i++){

for(letj = -gridDivisions;j <= gridDivisions;j++){

if(i === 0 && j === 0)continue;

grid.push({

position:{x:i \\* gridSize,y:j \\* gridSize},

size:0,

isIntersecting:false,

});

}

}

};

// Star position and size

conststarSize = 150;

letstarPos = {x:0,y:0};

// Rectangle position and size

constrectSize = {width:180,height:180};

letrectPos = {x:0,y:0};

letoffscreenBuffer,shaderProgram,offscreenCanvas;

constcalculateRectPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- rectSize.width / 2 \+ 200,y:canvasHeight / 2 \- rectSize.height / 2 \+ 120};

};

constcalculateStarPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- 100,y:canvasHeight / 2 \- 100};

};

constresultScale = 1/3;

constshaderScale = 1;

p.setup = ()=>{

p.createCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer = p.createGraphics(p.windowWidth,p.windowHeight);

offscreenCanvas = p.createGraphics(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale,p.WEBGL);

shaderProgram = offscreenCanvas.createShader(vertexShader,fragmentShader);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

createSampler();

};

p.mousePressed = ()=>{

dragging = true;

samplerPos = {x:p.mouseX,y:p.mouseY};

offsetX = samplerPos.x \- p.mouseX;

offsetY = samplerPos.y \- p.mouseY;

};

p.mouseDragged = ()=>{

if(dragging){

samplerPos = {x:p.mouseX \+ offsetX,y:p.mouseY \+ offsetY};

}

};

p.mouseReleased = ()=>{

dragging = false;

};

p.windowResized = ()=>{

p.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenCanvas.resizeCanvas(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

};

constshapeFill = (buffer,opacity,isShadowBuffer)=>{

constc = opacity \\* 255;

buffer.fill(c,isShadowBuffer ? 255 : c,c)

}

constdrawShapes = ({buffer,fill,stroke,shadow = false})=>{

// Draw shapes to the off-screen buffer

buffer.background(0);

buffer.noStroke();

// Draw star to the buffer

buffer.push();

fill ? shapeFill(buffer,0.15,shadow) : buffer.noFill();

stroke ? buffer.stroke(255,70) : buffer.noStroke();

buffer.translate(starPos.x,starPos.y);

buffer.beginShape();

for(leti = 0;i < 5;i++){

buffer.vertex(starSize \\* Math.cos((p.TWO\_PI \\* i) / 5),starSize \\* Math.sin((p.TWO\_PI \\* i) / 5));

buffer.vertex(starSize / 2 \\* Math.cos((p.TWO\_PI \\* (i \+ 0.5)) / 5),starSize / 2 \\* Math.sin((p.TWO\_PI \\* (i \+ 0.5)) / 5));

}

buffer.endShape(p.CLOSE);

buffer.pop();

// Draw rectangle to the buffer

fill ? shapeFill(buffer,0.95,shadow) : buffer.noFill();

stroke ? buffer.stroke(255) : buffer.noStroke();

buffer.rectMode(p.CORNER);

buffer.rect(rectPos.x,rectPos.y,rectSize.width,rectSize.height);

}

// Draw draggable square

constdrawSampler = ()=>{

p.rectMode(p.CENTER);

p.fill(

offscreenCanvas.get(samplerPos.x \\* shaderScale,samplerPos.y \\* shaderScale)\[0\],

);

p.stroke(255,77,0);

p.strokeWeight(2);

p.rect(samplerPos.x,samplerPos.y,20,20,2);

}

constdrawGrid = ({onlyWhenIntercepting = false} = {})=>{

p.noStroke();

constinterceptedPoints = grid.filter((point)=>point.isIntersecting);

constnonInterceptedPoints = grid.filter((point)=> !point.isIntersecting);

if(!onlyWhenIntercepting){

nonInterceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(200,20) : p.fill(255,100);

p.ellipse(circleX,circleY,point.size);

});

}

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(0,255,0,point.size \> 170 ? 10 : 50) : p.fill(0,255,0,255);

p.ellipse(circleX,circleY,point.size);

});

p.noFill();

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

p.stroke(0,50);

p.ellipse(circleX,circleY,point.size);

});

}

p.draw = ()=>{

totalIntersecting = grid.filter((point)=>point.isIntersecting).length;

offscreenCanvas.shader(shaderProgram);

drawShapes({

buffer:offscreenBuffer,

fill:true,

stroke:false,

shadow:true

})

drawShapes({

buffer:p,

fill:true,

stroke:true,

shadow:false

})

grid.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

constsampledColor = offscreenBuffer.get(circleX,circleY);

if(sampledColor\[0\] \> 0 && sampledColor\[1\] === 255){

point.size = 5;

point.isIntersecting = true;

}else{

point.size = 5;

point.isIntersecting = false;

}

});

drawGrid()

drawSampler()

shaderProgram.setUniform("uTexture",offscreenBuffer);

shaderProgram.setUniform("wSize",p.width);

shaderProgram.setUniform("hSize",p.height);

offscreenCanvas.beginShape();

offscreenCanvas.vertex(-1, -1,0,0);

offscreenCanvas.vertex(1, -1,1,0);

offscreenCanvas.vertex(1,1,1,1);

offscreenCanvas.vertex(-1,1,0,1);

offscreenCanvas.endShape(p.CLOSE);

constsizeVec = p.createVector(p.width,p.height).mult(resultScale);

p.image(offscreenCanvas,0,p.height \- sizeVec.y,sizeVec.x,sizeVec.y);

p.fill(255,77,0);

p.noStroke();

constposBottom = p.height \- (p.height \- samplerPos.y) \\* resultScale;

p.ellipse(samplerPos.x \\* resultScale,posBottom,4);

};

};

**Hint: Click anywhere on the canvas to see how the shader works on that pixel.**

Here is the fragment shader used to sample the texture:

```
1precision mediump float;
2uniform sampler2D uTexture;
3uniform float wSize;
4
5varying vec2 vTexCoord;
6
7const int gridSize = 15;
8const int gridDivisions = 4;
9
10void main() {
11  vec2 uv = vTexCoord;
12  uv.y = 1.0 - uv.y;
13
14  int shadowCounter = 0;
15  for (int i = -gridDivisions; i <= gridDivisions; i++) {
16    for (int j = -gridDivisions; j <= gridDivisions; j++) {
17      vec2 offset = vec2(i * gridSize, j * gridSize);
18      vec4 color = texture2D(uTexture, uv + offset / wSize);
19      if (color.r > 0.0 && color.g == 1.) {
20        shadowCounter++;
21      }
22    }
23  }
24
25  float shadowFactor = float(shadowCounter) / float((gridDivisions * 2 + 1) * (gridDivisions * 2 + 1));
26  vec3 color = vec3(1. - shadowFactor);
27
28  gl_FragColor = vec4(color, 1.0);
29}
```

In this example, we sample a grid of points around our pixel and evaluate whether the point intersects with an object; if it does, it will “add a shadow”.

We can distinguish our first issue: the produced shadow is pixelated. Let’s add a random rotation to the grid, this will help smooth our result:

PreviewConsole

Sandbox - CodeSandbox

**Something went wrong**

/sketch.js: Cannot read properties of undefined (reading 'resizeCanvas') (161:20)

158 \| p.windowResized = () => {
159 \| p.resizeCanvas(p.windowWidth, p.windowHeight);
160 \| offscreenBuffer.resizeCanvas(p.windowWidth, p.windowHeight);
\> 161 \| offscreenCanvas.resizeCanvas(p.windowWidth \* shaderScale, p.windowHeight \* shaderScale);
^
162 \| samplerPos = { x: p.width / 2, y: p.height / 2 };
163 \| rectPos = calculateRectPos(p.width, p.height);
164 \| starPos = calculateStarPos(p.width, p.height);

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

Clean

sketch.js

app.css

App.js

999

1

2

3

4

5

6

7

8

9

10

11

12

13

14

15

16

17

18

19

20

21

22

23

24

25

26

27

28

29

30

31

32

33

34

35

36

37

38

39

40

41

42

43

44

45

46

47

48

49

50

51

52

53

54

55

56

57

58

59

60

61

62

63

64

65

66

67

68

69

70

71

72

73

74

75

76

77

78

79

80

81

82

83

84

85

86

87

88

89

90

91

92

93

94

95

96

97

98

99

100

101

102

103

104

105

106

107

108

109

110

111

112

113

114

115

116

117

118

119

120

121

122

123

124

125

126

127

128

129

130

131

132

133

134

135

136

137

138

139

140

141

142

143

144

145

146

147

148

149

150

151

152

153

154

155

156

157

158

159

160

161

162

163

164

165

166

167

168

169

170

171

172

173

174

175

176

177

178

179

180

181

182

183

184

185

186

187

188

189

190

191

192

193

194

195

196

197

198

199

200

201

202

203

204

205

206

207

208

209

210

211

212

213

214

215

216

217

218

219

220

221

222

223

224

225

226

227

228

229

230

231

232

233

234

235

236

237

238

239

240

241

242

243

244

245

246

247

248

249

250

251

252

253

254

255

256

257

258

259

260

261

262

263

264

265

266

267

268

269

270

271

272

273

274

275

276

277

278

279

280

281

282

283

284

285

286

287

288

289

290

291

292

293

294

295

exportconstsketch = (p)=>{

constvertexShader = \`

precision mediump float;

attribute vec3 aPosition;

attribute vec2 aTexCoord;

varying vec2 vTexCoord;

void main() {

vTexCoord = aTexCoord;

gl\_Position = vec4(aPosition, 1.0);

}

\`;

constfragmentShader = \`

precision mediump float;

uniform sampler2D uTexture;

uniform float wSize;

uniform float hSize;

varying vec2 vTexCoord;

const int gridSize = 15;

const int gridDivisions = 4;

vec3 random3(vec3 c) {

float j = 4096.0 \* sin(dot(c, vec3(17.0, 59.4, 15.0)));

vec3 r;

r.z = fract(512.0 \* j);

j \*= .125;

r.x = fract(512.0 \* j);

j \*= .125;

r.y = fract(512.0 \* j);

return r - 0.5;

}

float getNoise(vec2 uv, float screenWidth) {

vec2 scaledUV = uv \* screenWidth;

vec3 seed = vec3(scaledUV, mod(scaledUV.x + scaledUV.y, screenWidth));

vec3 noise = random3(seed);

return noise.x \* 0.3 + noise.y \* 0.3 + noise.z \* 0.4;

}

void main() {

vec2 uv = vTexCoord;

uv.y = 1.0 - uv.y;

float noiseSample = getNoise(uv, wSize);

float angle = noiseSample \* 3.14159265;

float cosAngle = cos(angle);

float sinAngle = sin(angle);

int shadowCounter = 0;

for (int i = -gridDivisions; i <= gridDivisions; i++) {

for (int j = -gridDivisions; j <= gridDivisions; j++) {

vec2 offset = vec2(i \* gridSize, j \* gridSize);

vec2 rotatedOffset;

rotatedOffset.x = cosAngle \* offset.x - sinAngle \* offset.y;

rotatedOffset.y = sinAngle \* offset.x + cosAngle \* offset.y;

vec4 color = texture2D(uTexture, uv + rotatedOffset / vec2(wSize, hSize));

if (color.r > 0.0 && color.g == 1.) {

shadowCounter++;

}

}

}

float shadowFactor = float(shadowCounter) / float((gridDivisions \* 2 + 1) \* (gridDivisions \* 2 + 1));

vec3 color = vec3(1. - shadowFactor);

gl\_FragColor = vec4(color, 1.0);

}

\`;

letsamplerPos = {x:0,y:0};

letdragging = false;

letoffsetX,offsetY;

letgrid = \[\];

lettotalIntersecting = 0;

constgridSize = 15;

constgridDivisions = 4;

constcreateSampler = ()=>{

for(leti = -gridDivisions;i <= gridDivisions;i++){

for(letj = -gridDivisions;j <= gridDivisions;j++){

if(i === 0 && j === 0)continue;

grid.push({

position:{x:i \\* gridSize,y:j \\* gridSize},

size:0,

isIntersecting:false,

});

}

}

};

// Star position and size

conststarSize = 150;

letstarPos = {x:0,y:0};

// Rectangle position and size

constrectSize = {width:180,height:180};

letrectPos = {x:0,y:0};

letoffscreenBuffer,shaderProgram,offscreenCanvas;

constcalculateRectPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- rectSize.width / 2 \+ 200,y:canvasHeight / 2 \- rectSize.height / 2 \+ 120};

};

constcalculateStarPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- 100,y:canvasHeight / 2 \- 100};

};

constresultScale = 1/3;

constshaderScale = 1;

p.setup = ()=>{

p.createCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer = p.createGraphics(p.windowWidth,p.windowHeight);

offscreenCanvas = p.createGraphics(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale,p.WEBGL);

shaderProgram = offscreenCanvas.createShader(vertexShader,fragmentShader);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

createSampler();

};

p.mousePressed = ()=>{

dragging = true;

samplerPos = {x:p.mouseX,y:p.mouseY};

offsetX = samplerPos.x \- p.mouseX;

offsetY = samplerPos.y \- p.mouseY;

};

p.mouseDragged = ()=>{

if(dragging){

samplerPos = {x:p.mouseX \+ offsetX,y:p.mouseY \+ offsetY};

}

};

p.mouseReleased = ()=>{

dragging = false;

};

p.windowResized = ()=>{

p.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenCanvas.resizeCanvas(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

};

constshapeFill = (buffer,opacity,isShadowBuffer)=>{

constc = opacity \\* 255;

buffer.fill(c,isShadowBuffer ? 255 : c,c)

}

constdrawShapes = ({buffer,fill,stroke,shadow = false})=>{

// Draw shapes to the off-screen buffer

buffer.background(0);

buffer.noStroke();

// Draw star to the buffer

buffer.push();

fill ? shapeFill(buffer,0.15,shadow) : buffer.noFill();

stroke ? buffer.stroke(255,70) : buffer.noStroke();

buffer.translate(starPos.x,starPos.y);

buffer.beginShape();

for(leti = 0;i < 5;i++){

buffer.vertex(starSize \\* Math.cos((p.TWO\_PI \\* i) / 5),starSize \\* Math.sin((p.TWO\_PI \\* i) / 5));

buffer.vertex(starSize / 2 \\* Math.cos((p.TWO\_PI \\* (i \+ 0.5)) / 5),starSize / 2 \\* Math.sin((p.TWO\_PI \\* (i \+ 0.5)) / 5));

}

buffer.endShape(p.CLOSE);

buffer.pop();

// Draw rectangle to the buffer

fill ? shapeFill(buffer,0.95,shadow) : buffer.noFill();

stroke ? buffer.stroke(255) : buffer.noStroke();

buffer.rectMode(p.CORNER);

buffer.rect(rectPos.x,rectPos.y,rectSize.width,rectSize.height);

}

// Draw draggable square

constdrawSampler = ()=>{

p.rectMode(p.CENTER);

p.fill(

offscreenCanvas.get(samplerPos.x \\* shaderScale,samplerPos.y \\* shaderScale)\[0\],

);

p.stroke(255,77,0);

p.strokeWeight(2);

p.rect(samplerPos.x,samplerPos.y,20,20,2);

}

constdrawGrid = ({onlyWhenIntercepting = false} = {})=>{

p.noStroke();

constinterceptedPoints = grid.filter((point)=>point.isIntersecting);

constnonInterceptedPoints = grid.filter((point)=> !point.isIntersecting);

if(!onlyWhenIntercepting){

nonInterceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(200,20) : p.fill(255,100);

p.ellipse(circleX,circleY,point.size);

});

}

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(0,255,0,point.size \> 170 ? 10 : 50) : p.fill(0,255,0,255);

p.ellipse(circleX,circleY,point.size);

});

p.noFill();

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

p.stroke(0,50);

p.ellipse(circleX,circleY,point.size);

});

}

p.draw = ()=>{

totalIntersecting = grid.filter((point)=>point.isIntersecting).length;

offscreenCanvas.shader(shaderProgram);

drawShapes({

buffer:offscreenBuffer,

fill:true,

stroke:false,

shadow:true

})

drawShapes({

buffer:p,

fill:true,

stroke:true,

shadow:false

})

grid.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

constsampledColor = offscreenBuffer.get(circleX,circleY);

if(sampledColor\[0\] \> 0 && sampledColor\[1\] === 255){

point.size = 5;

point.isIntersecting = true;

}else{

point.size = 5;

point.isIntersecting = false;

}

});

drawGrid()

drawSampler()

shaderProgram.setUniform("uTexture",offscreenBuffer);

shaderProgram.setUniform("wSize",p.width);

shaderProgram.setUniform("hSize",p.height);

offscreenCanvas.beginShape();

offscreenCanvas.vertex(-1, -1,0,0);

offscreenCanvas.vertex(1, -1,1,0);

offscreenCanvas.vertex(1,1,1,1);

offscreenCanvas.vertex(-1,1,0,1);

offscreenCanvas.endShape(p.CLOSE);

constsizeVec = p.createVector(p.width,p.height).mult(resultScale);

p.image(offscreenCanvas,0,p.height \- sizeVec.y,sizeVec.x,sizeVec.y);

p.fill(255,77,0);

p.noStroke();

constposBottom = p.height \- (p.height \- samplerPos.y) \\* resultScale;

p.ellipse(samplerPos.x \\* resultScale,posBottom,4);

};

};

Note

To simplify the visualization, the grid will not rotate on the debug view, but it is rotating on the shader.

```
1precision mediump float;
2uniform sampler2D uTexture;
3uniform float wSize;
4uniform float hSize;
5
6varying vec2 vTexCoord;
7
8const int gridSize = 15;
9const int gridDivisions = 4;
10
11
12vec3 random3(vec3 c) {
13  float j = 4096.0 * sin(dot(c, vec3(17.0, 59.4, 15.0)));
14  vec3 r;
15  r.z = fract(512.0 * j);
16  j *= .125;
17  r.x = fract(512.0 * j);
18  j *= .125;
19  r.y = fract(512.0 * j);
20  return r - 0.5;
21}
22
23float getNoise(vec2 uv, float screenWidth) {
24  vec2 scaledUV = uv * screenWidth;
25  vec3 seed = vec3(scaledUV, mod(scaledUV.x + scaledUV.y, screenWidth));
26  vec3 noise = random3(seed);
27  return noise.x * 0.3 + noise.y * 0.3 + noise.z * 0.4;
28}
29
30
31void main() {
32  vec2 uv = vTexCoord;
33  uv.y = 1.0 - uv.y;
34
35  float noiseSample = getNoise(uv, wSize);
36
37  float angle = noiseSample * 3.14159265;
38  float cosAngle = cos(angle);
39  float sinAngle = sin(angle);
40
41  int shadowCounter = 0;
42  for (int i = -gridDivisions; i <= gridDivisions; i++) {
43    for (int j = -gridDivisions; j <= gridDivisions; j++) {
44      vec2 offset = vec2(i * gridSize, j * gridSize);
45
46      vec2 rotatedOffset;
47      rotatedOffset.x = cosAngle * offset.x - sinAngle * offset.y;
48      rotatedOffset.y = sinAngle * offset.x + cosAngle * offset.y;
49
50      vec4 color = texture2D(uTexture, uv + rotatedOffset / vec2(wSize, hSize));
51
52      if (color.r > 0.0 && color.g == 1.) {
53        shadowCounter++;
54      }
55    }
56  }
57
58  float shadowFactor = float(shadowCounter) / float((gridDivisions * 2 + 1) * (gridDivisions * 2 + 1));
59  vec3 color = vec3(1. - shadowFactor);
60
61  gl_FragColor = vec4(color, 1.0);
62}
```

This works; we could call it a day, but every shadow has the same size! In real life, objects near the wall should produce a _smaller shadow._ To figure out which points create shadows that affect our pixel, we must consider the size of the shadow.

Let's illustrate this by drawing a `circle` to represent the size of the shadow produced by each point.

PreviewConsole

Sandbox - CodeSandbox

**Something went wrong**

/sketch.js: Cannot read properties of undefined (reading 'resizeCanvas') (174:20)

171 \| p.windowResized = () => {
172 \| p.resizeCanvas(p.windowWidth, p.windowHeight);
173 \| offscreenBuffer.resizeCanvas(p.windowWidth, p.windowHeight);
\> 174 \| offscreenCanvas.resizeCanvas(p.windowWidth \* shaderScale, p.windowHeight \* shaderScale);
^
175 \| samplerPos = { x: p.width / 2, y: p.height / 2 };
176 \| rectPos = calculateRectPos(p.width, p.height);
177 \| starPos = calculateStarPos(p.width, p.height);

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

Clean

sketch.js

app.css

App.js

999

1

2

3

4

5

6

7

8

9

10

11

12

13

14

15

16

17

18

19

20

21

22

23

24

25

26

27

28

29

30

31

32

33

34

35

36

37

38

39

40

41

42

43

44

45

46

47

48

49

50

51

52

53

54

55

56

57

58

59

60

61

62

63

64

65

66

67

68

69

70

71

72

73

74

75

76

77

78

79

80

81

82

83

84

85

86

87

88

89

90

91

92

93

94

95

96

97

98

99

100

101

102

103

104

105

106

107

108

109

110

111

112

113

114

115

116

117

118

119

120

121

122

123

124

125

126

127

128

129

130

131

132

133

134

135

136

137

138

139

140

141

142

143

144

145

146

147

148

149

150

151

152

153

154

155

156

157

158

159

160

161

162

163

164

165

166

167

168

169

170

171

172

173

174

175

176

177

178

179

180

181

182

183

184

185

186

187

188

189

190

191

192

193

194

195

196

197

198

199

200

201

202

203

204

205

206

207

208

209

210

211

212

213

214

215

216

217

218

219

220

221

222

223

224

225

226

227

228

229

230

231

232

233

234

235

236

237

238

239

240

241

242

243

244

245

246

247

248

249

250

251

252

253

254

255

256

257

258

259

260

261

262

263

264

265

266

267

268

269

270

271

272

273

274

275

276

277

278

279

280

281

282

283

284

285

286

287

288

289

290

291

292

293

294

295

296

297

298

299

300

301

302

303

304

305

306

307

308

309

310

311

312

313

exportconstsketch = (p)=>{

constvertexShader = \`

precision mediump float;

attribute vec3 aPosition;

attribute vec2 aTexCoord;

varying vec2 vTexCoord;

void main() {

vTexCoord = aTexCoord;

gl\_Position = vec4(aPosition, 1.0);

}

\`;

constfragmentShader = \`

precision highp float;

uniform sampler2D uTexture;

uniform highp float wSize;

uniform highp float hSize;

varying vec2 vTexCoord;

const int gridSize = 15;

const int gridDivisions = 4;

const float minSize = 20.;

const float maxSize = 300.;

vec3 random3(vec3 c) {

float j = 4096.0 \* sin(dot(c, vec3(17.0, 59.4, 15.0)));

vec3 r;

r.z = fract(512.0 \* j);

j \*= .125;

r.x = fract(512.0 \* j);

j \*= .125;

r.y = fract(512.0 \* j);

return r - 0.5;

}

float getNoise(vec2 uv, float screenWidth) {

vec2 scaledUV = uv \* screenWidth;

vec3 seed = vec3(scaledUV, mod(scaledUV.x + scaledUV.y, screenWidth));

vec3 noise = random3(seed);

return noise.x \* 0.3 + noise.y \* 0.3 + noise.z \* 0.4;

}

void main() {

vec2 uv = vTexCoord;

uv.y = 1.0 - uv.y;

vec3 finalColor = vec3(0.0);

int shadowCounter = 0;

float shadowInfluence = 0.0;

float noiseSample = getNoise(uv, wSize);

float angle = noiseSample \* 3.14159265;

float cosAngle = cos(angle);

float sinAngle = sin(angle);

for (int i = -gridDivisions; i <= gridDivisions; i++) {

for (int j = -gridDivisions; j <= gridDivisions; j++) {

vec2 offset = vec2(float(i \* gridSize), float(j \* gridSize));

vec2 rotatedOffset;

rotatedOffset.x = cosAngle \* offset.x - sinAngle \* offset.y;

rotatedOffset.y = sinAngle \* offset.x + cosAngle \* offset.y;

vec4 color = texture2D(uTexture, uv + rotatedOffset / vec2(wSize, hSize));

if (color.r > 0.0 && color.g == 1.) {

float dist = length(offset);

float size = color.r;

size = (size \* (maxSize - minSize)) + minSize;

if (size / 2. >= dist) {

shadowInfluence += mix(8., 0.5, size / maxSize);

shadowCounter++;

}

}

}

}

float shadowFactor = shadowInfluence / float(gridDivisions \* 2 + 1) / float(gridDivisions \* 2 + 1);

shadowFactor = clamp(shadowFactor, 0.0, 0.8);

vec3 color = vec3(1. - shadowFactor);

gl\_FragColor = vec4(color, 1.0);

}

\`;

letsamplerPos = {x:0,y:0};

letdragging = false;

letoffsetX,offsetY;

letgrid = \[\];

lettotalIntersecting = 0;

constgridSize = 15;

constgridDivisions = 4;

constcreateSampler = ()=>{

for(leti = -gridDivisions;i <= gridDivisions;i++){

for(letj = -gridDivisions;j <= gridDivisions;j++){

if(i === 0 && j === 0)continue;

grid.push({

position:{x:i \\* gridSize,y:j \\* gridSize},

size:0,

isIntersecting:false,

});

}

}

};

// Star position and size

conststarSize = 150;

letstarPos = {x:0,y:0};

// Rectangle position and size

constrectSize = {width:180,height:180};

letrectPos = {x:0,y:0};

letoffscreenBuffer,shaderProgram,offscreenCanvas;

constcalculateRectPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- rectSize.width / 2 \+ 200,y:canvasHeight / 2 \- rectSize.height / 2 \+ 120};

};

constcalculateStarPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- 100,y:canvasHeight / 2 \- 100};

};

constresultScale = 1/3;

constshaderScale = 1;

p.setup = ()=>{

p.createCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer = p.createGraphics(p.windowWidth,p.windowHeight);

offscreenCanvas = p.createGraphics(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale,p.WEBGL);

shaderProgram = offscreenCanvas.createShader(vertexShader,fragmentShader);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

createSampler();

};

p.mousePressed = ()=>{

dragging = true;

samplerPos = {x:p.mouseX,y:p.mouseY};

offsetX = samplerPos.x \- p.mouseX;

offsetY = samplerPos.y \- p.mouseY;

};

p.mouseDragged = ()=>{

if(dragging){

samplerPos = {x:p.mouseX \+ offsetX,y:p.mouseY \+ offsetY};

}

};

p.mouseReleased = ()=>{

dragging = false;

};

p.windowResized = ()=>{

p.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenCanvas.resizeCanvas(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

};

constshapeFill = (buffer,opacity,isShadowBuffer)=>{

constc = opacity \\* 255;

buffer.fill(c,isShadowBuffer ? 255 : c,c)

}

constdrawShapes = ({buffer,fill,stroke,shadow = false})=>{

// Draw shapes to the off-screen buffer

buffer.background(0);

buffer.noStroke();

// Draw star to the buffer

buffer.push();

fill ? shapeFill(buffer,0.15,shadow) : buffer.noFill();

stroke ? buffer.stroke(255,70) : buffer.noStroke();

buffer.translate(starPos.x,starPos.y);

buffer.beginShape();

for(leti = 0;i < 5;i++){

buffer.vertex(starSize \\* Math.cos((p.TWO\_PI \\* i) / 5),starSize \\* Math.sin((p.TWO\_PI \\* i) / 5));

buffer.vertex(starSize / 2 \\* Math.cos((p.TWO\_PI \\* (i \+ 0.5)) / 5),starSize / 2 \\* Math.sin((p.TWO\_PI \\* (i \+ 0.5)) / 5));

}

buffer.endShape(p.CLOSE);

buffer.pop();

// Draw rectangle to the buffer

fill ? shapeFill(buffer,0.95,shadow) : buffer.noFill();

stroke ? buffer.stroke(255) : buffer.noStroke();

buffer.rectMode(p.CORNER);

buffer.rect(rectPos.x,rectPos.y,rectSize.width,rectSize.height);

}

// Draw draggable square

constdrawSampler = ()=>{

p.rectMode(p.CENTER);

p.fill(

offscreenCanvas.get(samplerPos.x \\* shaderScale,samplerPos.y \\* shaderScale)\[0\],

);

p.stroke(255,77,0);

p.strokeWeight(2);

p.rect(samplerPos.x,samplerPos.y,20,20,2);

}

constdrawGrid = ({onlyWhenIntercepting = false} = {})=>{

p.noStroke();

constinterceptedPoints = grid.filter((point)=>point.isIntersecting);

constnonInterceptedPoints = grid.filter((point)=> !point.isIntersecting);

if(!onlyWhenIntercepting){

nonInterceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(200,20) : p.fill(255,100);

p.ellipse(circleX,circleY,point.size);

});

}

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(0,255,0,point.size \> 170 ? 10 : 50) : p.fill(0,255,0,255);

p.ellipse(circleX,circleY,point.size);

});

p.noFill();

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

p.stroke(0,50);

p.ellipse(circleX,circleY,point.size);

});

}

p.draw = ()=>{

totalIntersecting = grid.filter((point)=>point.isIntersecting).length;

offscreenCanvas.shader(shaderProgram);

drawShapes({

buffer:offscreenBuffer,

fill:true,

stroke:false,

shadow:true

})

drawShapes({

buffer:p,

fill:true,

stroke:true,

shadow:false

})

grid.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

constsampledColor = offscreenBuffer.get(circleX,circleY);

constminSize = 20

constmaxSize = 300

if(sampledColor\[0\] \> 0 && sampledColor\[1\] === 255){

letsize = sampledColor\[0\] / 255;

size = size \\* (maxSize \- minSize) \+ minSize;

point.size = size;

point.isIntersecting = size/2 >= Math.hypot(circleX \- samplerPos.x,circleY \- samplerPos.y);

}else{

point.size = 5;

point.isIntersecting = false;

}

});

drawGrid()

drawSampler()

shaderProgram.setUniform("uTexture",offscreenBuffer);

shaderProgram.setUniform("wSize",p.width);

shaderProgram.setUniform("hSize",p.height);

offscreenCanvas.beginShape();

offscreenCanvas.vertex(-1, -1,0,0);

offscreenCanvas.vertex(1, -1,1,0);

offscreenCanvas.vertex(1,1,1,1);

offscreenCanvas.vertex(-1,1,0,1);

offscreenCanvas.endShape(p.CLOSE);

constsizeVec = p.createVector(p.width,p.height).mult(resultScale);

p.image(offscreenCanvas,0,p.height \- sizeVec.y,sizeVec.x,sizeVec.y);

p.fill(255,77,0);

p.noStroke();

constposBottom = p.height \- (p.height \- samplerPos.y) \\* resultScale;

p.ellipse(samplerPos.x \\* resultScale,posBottom,4);

};

};

Each circle represents the **radius of the shadow produced by that point in space**. The radius was calculated by sampling the `depth map` at that point. Because the square is further away, its shadow will cover a larger area. A green circle means that, for that given sample, a surface contributes a shadow to our pixel.

Remember, we are debugging just one pixel at a time, this process has to be done for each pixel on your screen. On [our designer's](https://x.com/dmowl_) 2k monitor, that’s about `2442240 pixels`, and he also has 30 other design tools opened, so we better optimize this thing.

Also, there is another problem that you might have noticed by now: the shadows look “blocky.” This is mainly because we are using a square grid to sample our depth map.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F32ddab549d517ef9502e6d359492e9d0%2Fdaylight-shadows.webp&w=3840&q=75)

So, how can we solve this problem? When searching for the answer, we remembered this awesome library called [pmndrs/drei](https://github.com/pmndrs/drei), a collection of useful helpers for `react-three-fiber`. We couldn’t use the library (we are using OGL), but thankfully, it’s open source, so we get to see how they implemented it. They used something called `vogelDisk` to sample the depth shader.

## Vogel disk sampling

The Vogel Disk algorithm is a method for distributing points evenly within a circular area, using the golden angle to achieve uniform spacing. This approach significantly enhances sampling by reducing clustering and gaps compared to grid-based methods, leading to improved sampling quality, reduced aliasing artifacts, and more natural, visually appealing results.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2Fb9e0e9868a6c7f1773d88fa2ec0908d8%2Fshadows2.webp&w=3840&q=75)

Here is how we implemented the `Vogel Disk Sampling`:

```
1precision highp float;
2uniform sampler2D uTexture;
3uniform highp float wSize;
4uniform highp float hSize;
5
6varying vec2 vTexCoord;
7
8const float pi = 3.1415926535897932384626433832795;
9const float goldenAngle = pi * (3.0 - sqrt(5.0)); // Golden angle in radians
10const float diskSize = 80.0;
11const int diskSamples = 100;
12const float minSize = 20.;
13const float maxSize = 300.;
14
15vec3 rand(vec2 uv) {
16  return vec3(
17    fract(sin(dot(uv, vec2(12.75613, 38.12123))) * 13234.76575),
18    fract(sin(dot(uv, vec2(19.45531, 58.46547))) * 43678.23431),
19    fract(sin(dot(uv, vec2(23.67817, 78.23121))) * 93567.23423)
20  );
21}
22
23void main() {
24  vec2 uv = vTexCoord;
25  uv.y = 1.0 - uv.y;
26
27  int shadowCounter = 0;
28  float shadowInfluence = 0.0;
29  float noiseSample = rand(uv).x;
30
31  float angle = noiseSample * pi;
32  float cosAngle = cos(angle);
33  float sinAngle = sin(angle);
34
35  for (int i = 1; i <= diskSamples; i++) {
36    float r = diskSize * sqrt(float(i) / float(diskSamples));
37    float theta = float(i) * goldenAngle;
38
39    vec2 offset;
40    offset.x = r * cos(theta);
41    offset.y = r * sin(theta);
42
43    vec2 rotatedOffset;
44    rotatedOffset.x = cosAngle * offset.x - sinAngle * offset.y;
45    rotatedOffset.y = sinAngle * offset.x + cosAngle * offset.y;
46
47    vec4 color = texture2D(uTexture, uv + rotatedOffset / vec2(wSize, hSize));
48    if (color.r > 0.0 && color.g == 1.0) {
49      float dist = length(offset);
50      float size = color.r;
51      size = (size * (maxSize - minSize)) + minSize;
52
53      if (size / 2.0 >= dist) {
54        shadowInfluence += mix(8.0, 0.5, size / maxSize);
55        shadowCounter++;
56      }
57    }
58  }
59
60  float shadowFactor = shadowInfluence / float(diskSamples);
61  shadowFactor = clamp(shadowFactor, 0.0, 0.8);
62  vec3 color = vec3(1.0 - shadowFactor);
63
64  gl_FragColor = vec4(color, 1.0);
65}
```

Here is the debug version for it:

PreviewConsole

Sandbox - CodeSandbox

**Something went wrong**

/sketch.js: Cannot read properties of undefined (reading 'resizeCanvas') (170:20)

167 \| p.windowResized = () => {
168 \| p.resizeCanvas(p.windowWidth, p.windowHeight);
169 \| offscreenBuffer.resizeCanvas(p.windowWidth, p.windowHeight);
\> 170 \| offscreenCanvas.resizeCanvas(p.windowWidth \* shaderScale, p.windowHeight \* shaderScale);
^
171 \| samplerPos = { x: p.width / 2, y: p.height / 2 };
172 \| rectPos = calculateRectPos(p.width, p.height);
173 \| starPos = calculateStarPos(p.width, p.height);

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

```
"%s

%s
"
```

```
"An error occurred in the <App> component."
```

```
"Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries."
```

Clean

sketch.js

app.css

App.js

999

1

2

3

4

5

6

7

8

9

10

11

12

13

14

15

16

17

18

19

20

21

22

23

24

25

26

27

28

29

30

31

32

33

34

35

36

37

38

39

40

41

42

43

44

45

46

47

48

49

50

51

52

53

54

55

56

57

58

59

60

61

62

63

64

65

66

67

68

69

70

71

72

73

74

75

76

77

78

79

80

81

82

83

84

85

86

87

88

89

90

91

92

93

94

95

96

97

98

99

100

101

102

103

104

105

106

107

108

109

110

111

112

113

114

115

116

117

118

119

120

121

122

123

124

125

126

127

128

129

130

131

132

133

134

135

136

137

138

139

140

141

142

143

144

145

146

147

148

149

150

151

152

153

154

155

156

157

158

159

160

161

162

163

164

165

166

167

168

169

170

171

172

173

174

175

176

177

178

179

180

181

182

183

184

185

186

187

188

189

190

191

192

193

194

195

196

197

198

199

200

201

202

203

204

205

206

207

208

209

210

211

212

213

214

215

216

217

218

219

220

221

222

223

224

225

226

227

228

229

230

231

232

233

234

235

236

237

238

239

240

241

242

243

244

245

246

247

248

249

250

251

252

253

254

255

256

257

258

259

260

261

262

263

264

265

266

267

268

269

270

271

272

273

274

275

276

277

278

279

280

281

282

283

284

285

286

287

288

289

290

291

292

293

294

295

296

297

298

299

300

301

302

303

304

305

306

307

308

309

exportconstsketch = (p)=>{

constvertexShader = \`

precision mediump float;

attribute vec3 aPosition;

attribute vec2 aTexCoord;

varying vec2 vTexCoord;

void main() {

vTexCoord = aTexCoord;

gl\_Position = vec4(aPosition, 1.0);

}

\`;

constfragmentShader = \`

precision highp float;

uniform sampler2D uTexture;

uniform highp float wSize;

uniform highp float hSize;

varying vec2 vTexCoord;

const float pi = 3.1415926535897932384626433832795;

const float goldenAngle = pi \* (3.0 - sqrt(5.0)); // Golden angle in radians

const float diskSize = 80.0;

const int diskSamples = 100;

const float minSize = 20.;

const float maxSize = 300.;

vec3 rand(vec2 uv) {

return vec3(

fract(sin(dot(uv, vec2(12.75613, 38.12123))) \* 13234.76575),

fract(sin(dot(uv, vec2(19.45531, 58.46547))) \* 43678.23431),

fract(sin(dot(uv, vec2(23.67817, 78.23121))) \* 93567.23423)

);

}

void main() {

vec2 uv = vTexCoord;

uv.y = 1.0 - uv.y;

int shadowCounter = 0;

float shadowInfluence = 0.0;

float noiseSample = rand(uv).x;

float angle = noiseSample \* pi;

float cosAngle = cos(angle);

float sinAngle = sin(angle);

for (int i = 1; i <= diskSamples; i++) {

float r = diskSize \* sqrt(float(i) / float(diskSamples));

float theta = float(i) \* goldenAngle;

vec2 offset;

offset.x = r \* cos(theta);

offset.y = r \* sin(theta);

vec2 rotatedOffset;

rotatedOffset.x = cosAngle \* offset.x - sinAngle \* offset.y;

rotatedOffset.y = sinAngle \* offset.x + cosAngle \* offset.y;

vec4 color = texture2D(uTexture, uv + rotatedOffset / vec2(wSize, hSize));

if (color.r > 0.0 && color.g == 1.0) {

float dist = length(offset);

float size = color.r;

size = (size \* (maxSize - minSize)) + minSize;

if (size / 2.0 >= dist) {

shadowInfluence += mix(8.0, 0.5, size / maxSize);

shadowCounter++;

}

}

}

float shadowFactor = shadowInfluence / float(diskSamples);

shadowFactor = clamp(shadowFactor, 0.0, 0.8);

vec3 color = vec3(1.0 - shadowFactor);

gl\_FragColor = vec4(color, 1.0);

}

\`;

letsamplerPos = {x:0,y:0};

letdragging = false;

letoffsetX,offsetY;

letgrid = \[\];

lettotalIntersecting = 0;

constdiskSize = 80;

constdiskSamples = 100;

constcreateSampler = ()=>{

// vogel disk sampling

constgoldenAngle = Math.PI \\* (3 \- Math.sqrt(5));// Golden angle in radians

for(leti = 1;i <= diskSamples;i++){

constr = diskSize \\* Math.sqrt(i / diskSamples);

consttheta = i \\* goldenAngle;

constx = r \\* Math.cos(theta);

consty = r \\* Math.sin(theta);

grid.push({

position:{x:x,y:y},

size:0,

isIntersecting:false,

});

}

};

// Star position and size

conststarSize = 150;

letstarPos = {x:0,y:0};

// Rectangle position and size

constrectSize = {width:180,height:180};

letrectPos = {x:0,y:0};

letoffscreenBuffer,shaderProgram,offscreenCanvas;

constcalculateRectPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- rectSize.width / 2 \+ 200,y:canvasHeight / 2 \- rectSize.height / 2 \+ 120};

};

constcalculateStarPos = (canvasWidth,canvasHeight)=>{

return{x:canvasWidth / 2 \- 100,y:canvasHeight / 2 \- 100};

};

constresultScale = 1/3;

constshaderScale = 1;

p.setup = ()=>{

p.createCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer = p.createGraphics(p.windowWidth,p.windowHeight);

offscreenCanvas = p.createGraphics(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale,p.WEBGL);

shaderProgram = offscreenCanvas.createShader(vertexShader,fragmentShader);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

createSampler();

};

p.mousePressed = ()=>{

dragging = true;

samplerPos = {x:p.mouseX,y:p.mouseY};

offsetX = samplerPos.x \- p.mouseX;

offsetY = samplerPos.y \- p.mouseY;

};

p.mouseDragged = ()=>{

if(dragging){

samplerPos = {x:p.mouseX \+ offsetX,y:p.mouseY \+ offsetY};

}

};

p.mouseReleased = ()=>{

dragging = false;

};

p.windowResized = ()=>{

p.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenBuffer.resizeCanvas(p.windowWidth,p.windowHeight);

offscreenCanvas.resizeCanvas(p.windowWidth \\* shaderScale,p.windowHeight \\* shaderScale);

samplerPos = {x:p.width / 2,y:p.height / 2};

rectPos = calculateRectPos(p.width,p.height);

starPos = calculateStarPos(p.width,p.height);

};

constshapeFill = (buffer,opacity,isShadowBuffer)=>{

constc = opacity \\* 255;

buffer.fill(c,isShadowBuffer ? 255 : c,c)

}

constdrawShapes = ({buffer,fill,stroke,shadow = false})=>{

// Draw shapes to the off-screen buffer

buffer.background(0);

buffer.noStroke();

// Draw star to the buffer

buffer.push();

fill ? shapeFill(buffer,0.15,shadow) : buffer.noFill();

stroke ? buffer.stroke(255,70) : buffer.noStroke();

buffer.translate(starPos.x,starPos.y);

buffer.beginShape();

for(leti = 0;i < 5;i++){

buffer.vertex(starSize \\* Math.cos((p.TWO\_PI \\* i) / 5),starSize \\* Math.sin((p.TWO\_PI \\* i) / 5));

buffer.vertex(starSize / 2 \\* Math.cos((p.TWO\_PI \\* (i \+ 0.5)) / 5),starSize / 2 \\* Math.sin((p.TWO\_PI \\* (i \+ 0.5)) / 5));

}

buffer.endShape(p.CLOSE);

buffer.pop();

// Draw rectangle to the buffer

fill ? shapeFill(buffer,0.95,shadow) : buffer.noFill();

stroke ? buffer.stroke(255) : buffer.noStroke();

buffer.rectMode(p.CORNER);

buffer.rect(rectPos.x,rectPos.y,rectSize.width,rectSize.height);

}

// Draw draggable square

constdrawSampler = ()=>{

p.rectMode(p.CENTER);

p.fill(

offscreenCanvas.get(samplerPos.x \\* shaderScale,samplerPos.y \\* shaderScale)\[0\],

);

p.stroke(255,77,0);

p.strokeWeight(2);

p.rect(samplerPos.x,samplerPos.y,20,20,2);

}

constdrawGrid = ({onlyWhenIntercepting = false} = {})=>{

p.noStroke();

constinterceptedPoints = grid.filter((point)=>point.isIntersecting);

constnonInterceptedPoints = grid.filter((point)=> !point.isIntersecting);

if(!onlyWhenIntercepting){

nonInterceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(200,20) : p.fill(255,100);

p.ellipse(circleX,circleY,point.size);

});

}

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

point.size \> 10 ? p.fill(0,255,0,point.size \> 170 ? 10 : 50) : p.fill(0,255,0,255);

p.ellipse(circleX,circleY,point.size);

});

p.noFill();

interceptedPoints.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

p.stroke(0,50);

p.ellipse(circleX,circleY,point.size);

});

}

p.draw = ()=>{

totalIntersecting = grid.filter((point)=>point.isIntersecting).length;

offscreenCanvas.shader(shaderProgram);

drawShapes({

buffer:offscreenBuffer,

fill:true,

stroke:false,

shadow:true

})

drawShapes({

buffer:p,

fill:true,

stroke:true,

shadow:false

})

grid.forEach((point)=>{

constcircleX = samplerPos.x \+ point.position.x;

constcircleY = samplerPos.y \+ point.position.y;

constsampledColor = offscreenBuffer.get(circleX,circleY);

constminSize = 20

constmaxSize = 300

if(sampledColor\[0\] \> 0 && sampledColor\[1\] === 255){

letsize = sampledColor\[0\] / 255;

size = size \\* (maxSize \- minSize) \+ minSize;

point.size = size;

point.isIntersecting = size/2 >= Math.hypot(circleX \- samplerPos.x,circleY \- samplerPos.y);

}else{

point.size = 5;

point.isIntersecting = false;

}

});

drawGrid()

drawSampler()

shaderProgram.setUniform("uTexture",offscreenBuffer);

shaderProgram.setUniform("wSize",p.width);

shaderProgram.setUniform("hSize",p.height);

offscreenCanvas.beginShape();

offscreenCanvas.vertex(-1, -1,0,0);

offscreenCanvas.vertex(1, -1,1,0);

offscreenCanvas.vertex(1,1,1,1);

offscreenCanvas.vertex(-1,1,0,1);

offscreenCanvas.endShape(p.CLOSE);

constsizeVec = p.createVector(p.width,p.height).mult(resultScale);

p.image(offscreenCanvas,0,p.height \- sizeVec.y,sizeVec.x,sizeVec.y);

p.fill(255,77,0);

p.noStroke();

constposBottom = p.height \- (p.height \- samplerPos.y) \\* resultScale;

p.ellipse(samplerPos.x \\* resultScale,posBottom,4);

};

};

As we can see in the final render, the star has no hard edges, and the square shadows seem much smoother. The best part? It uses fewer samples than the grid approach.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F020ef78f468902761fd7281dc6dcb60d%2Fshadows3.webp&w=3840&q=75)

Here is the same technique working on the [Daylight](https://daylightcomputer.com/) site.

![Blog image](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F01320c0a4f665014718aefb320ac50d8%2Fshadows-4.webp&w=3840&q=75)

## Final Thoughts

Being involved in the design process from the very beginning was a key part of achieving a great result, as it allowed us to understand how the site should feel. We focused our technical efforts on making the experience feel "calm and natural," which is why we chose to develop the soft shadows effect.

This discussion is just the beginning. Stay tuned for the next two articles where we will dive deeper into using Canvas for rendering and advanced debugging techniques to optimize performance and visual fidelity. These upcoming articles will provide further insights and tools to enhance your graphical projects. Keep posted!

* * *

May 31, 2024Matías Gonzalez, Matías Perez

[Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-shadows)[Share on X](https://twitter.com/intent/tweet?text=Check%20out%20%22Creating%20Daylight%20%7C%20The%20Shadows%22%20from%20%40basementstudio%20&url=https%3A%2F%2Fbasement.studio%2Fpost%2Fcreating-daylight-or-the-shadows)

## More from the blog

[![Whatever It Takes to Craft a Brand - Even a Long Flight](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2Fdc9c9a551d789dfe32660aabb0239f24%2Fhero.png&w=640&q=75)\\
\\
**Whatever It Takes to Craft a Brand - Even a Long Flight** \\
\\
July 14, 2025](https://basement.studio/post/whatever-it-takes-to-craft-a-brand-even-a-long-flight)

[![New Digital HQ — pt 1](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F018f5ba766e7d6132ff33c99f694ab88%2Fhero-website.png&w=640&q=75)\\
\\
**New Digital HQ — pt 1** \\
\\
May 20, 2025](https://basement.studio/post/new-digital-hq-pt-1)

[![Creating Daylight | The Devex](https://basement.studio/_next/image?url=https%3A%2F%2Fassets.basehub.com%2Fdd0abb74%2F97ba21a655f079f19ab9252b84a0b7e7%2Fdevex.webp&w=640&q=75)\\
\\
**Creating Daylight \| The Devex** \\
\\
June 6, 2024](https://basement.studio/post/creating-daylight-or-the-devex)

basement.studiobasement.studio

- [Home](https://basement.studio/)
- [Services](https://basement.studio/services)
- [Showcase(25)](https://basement.studio/showcase)
- [People](https://basement.studio/people)
- [Blog(27)](https://basement.studio/blog)
- [Lab](https://basement.studio/lab)
- Contact Us

Ready to tap into the basement vibe? Sign up for our newsletter and stay plugged into all the cool stuff we’re cooking up.

Roll Me In

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio), [LinkedIn](https://www.linkedin.com/company/basementstudio)

© basement.studio LLC 2026 all rights reserved

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio), [LinkedIn](https://www.linkedin.com/company/basementstudio)

© basement.studio LLC 2026 all rights reserved

CONTACT USclose

SEND MESSAGE →

[X (Twitter)](https://x.com/basementstudio), [Instagram](https://www.instagram.com/basementdotstudio), [GitHub](https://github.com/basementstudio)

[(hello@basement.studio)](mailto:hello@basement.studio)