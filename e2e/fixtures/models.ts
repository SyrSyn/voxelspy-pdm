/** Original procedural fixtures; geometry has exact independent millimeter oracles. */
export function triangleModel(triangles: number[][][]): string {
 return `solid fixture\n${triangles.map(points=>`facet normal 0 0 0\nouter loop\n${points.map(point=>`vertex ${point.join(' ')}`).join('\n')}\nendloop\nendfacet`).join('\n')}\nendsolid fixture\n`
}
export function boxStl(min: [number,number,number],max:[number,number,number]):string {
 const [x,y,z]=min;const [X,Y,Z]=max
 const points=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]]
 const faces=[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]]
 return triangleModel(faces.map(face=>face.map(index=>points[index]!)))
}
export const crossingStl=triangleModel([[[0,0,0],[4,0,0],[0,4,0]],[[1,1,-1],[1,1,1],[3,1,0]]])
export const degenerateStl=triangleModel([[[0,0,0],[1,0,0],[2,0,0]]])
