import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

function CameraController({ width }: { width: number }) {
    const { camera } = useThree();

    useEffect(() => {
        camera.position.set(
            4,
            5,
            width < 800 ? 9 : 7
        );
        camera.updateProjectionMatrix();
    }, [width, camera]);

    return null;
}

export default CameraController;