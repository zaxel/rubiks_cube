import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';

const Cubie = ({ pos, width }: { pos: [number, number, number], width: number }) => {
    const lineWidth = 8;

    return (
        <group>

            <mesh position={[pos[0], pos[1], pos[2]+(width/2)]}>
                <planeGeometry args={[width, width]} />
                {/* <boxGeometry args={[width, width, width]} /> */}
                <meshStandardMaterial color={colors.F} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0], pos[1], pos[2]-(width/2)]} rotation={[Math.PI, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.B} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>

            <mesh position={[pos[0], pos[1]+(width/2), pos[2]]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.U} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0], pos[1]-(width/2), pos[2]]} rotation={[Math.PI/2, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.D} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>


            <mesh position={[pos[0]+(width/2), pos[1], pos[2]]} rotation={[0,Math.PI/2, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.R} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0]-(width/2), pos[1], pos[2]]} rotation={[0, -Math.PI/2, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.L} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
        </group>
    );
};

export default Cubie;



   