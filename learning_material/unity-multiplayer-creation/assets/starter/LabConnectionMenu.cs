using Unity.Netcode;
using UnityEngine;

public sealed class LabConnectionMenu : MonoBehaviour
{
    private void OnGUI()
    {
        var manager = NetworkManager.Singleton;
        if (manager == null)
            return;

        GUILayout.BeginArea(new Rect(12, 12, 185, 135), GUI.skin.box);
        if (!manager.IsListening)
        {
            if (GUILayout.Button("Start Host"))
                manager.StartHost();
            if (GUILayout.Button("Start Client"))
                manager.StartClient();
        }
        else
        {
            GUILayout.Label(manager.IsHost ? "Host · Blue" :
                manager.IsConnectedClient ? "Client · Orange" : "Connecting...");
            if (GUILayout.Button("Disconnect"))
                manager.Shutdown();
        }
        GUILayout.EndArea();
    }
}
