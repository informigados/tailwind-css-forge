from __future__ import annotations

import ssl
from contextlib import closing
from ftplib import FTP, FTP_TLS, error_perm
from pathlib import Path, PurePosixPath


class FtpPublisher:
    protocol = "ftp"

    def test_connection(self, config: dict) -> dict:
        with closing(self._connect(config)) as ftp:
            ftp.quit()
        return {
            "protocol": self.protocol,
            "host": config["host"],
            "port": config["port"],
            "success": True,
            "message": "Conexão FTP validada com sucesso.",
        }

    def publish_directory(self, local_dir: Path, config: dict) -> dict:
        remote_root = config["remote_path"].strip() or "/"
        files_uploaded = 0

        with closing(self._connect(config)) as ftp:
            self._ensure_remote_dir(ftp, remote_root)
            for file_path in sorted(local_dir.rglob("*")):
                if file_path.is_dir():
                    continue
                remote_file = PurePosixPath(remote_root) / file_path.relative_to(local_dir).as_posix()
                self._ensure_remote_dir(ftp, str(remote_file.parent))
                with file_path.open("rb") as handle:
                    ftp.storbinary(f"STOR {remote_file}", handle)
                files_uploaded += 1
            ftp.quit()
        return {
            "protocol": self.protocol,
            "remote_path": remote_root,
            "files_uploaded": files_uploaded,
            "success": True,
            "message": "Publicação FTP concluída com sucesso.",
        }

    def _connect(self, config: dict) -> FTP:
        security_mode = config.get("ftp_security_mode", "explicit_tls")
        secure_client = None
        if security_mode == "explicit_tls":
            secure_client = FTP_TLS(context=ssl.create_default_context())
            ftp = secure_client
        elif security_mode == "insecure_plaintext":
            ftp = FTP()
        else:
            raise RuntimeError("Modo de segurança FTP inválido.")
        try:
            ftp.connect(config["host"], config["port"], timeout=15)
            if secure_client is not None:
                secure_client.auth()
            ftp.login(config["username"], config["password"])
            if secure_client is not None:
                secure_client.prot_p()
            ftp.set_pasv(config.get("passive_mode", True))
        except Exception:
            ftp.close()
            raise
        return ftp

    def _ensure_remote_dir(self, ftp: FTP, remote_path: str) -> None:
        target = PurePosixPath(remote_path)
        current = PurePosixPath(target.anchor)
        segments = target.parts[1:] if target.anchor else target.parts
        for segment in segments:
            current /= segment
            try:
                ftp.mkd(str(current))
            except error_perm as exc:
                if not str(exc).startswith("550"):
                    raise
