/**
 * vagrantfileTemplate.js — Generates Vagrantfile content and exports OS / instance-type constants.
 */

const OS_MAP = {
  'ubuntu-20.04': { box: 'bento/ubuntu-20.04', label: 'Ubuntu 20.04 LTS' },
  'ubuntu-22.04': { box: 'bento/ubuntu-22.04', label: 'Ubuntu 22.04 LTS' },
  'centos-9': { box: 'generic/centos9s', label: 'CentOS 9 Stream' },
  'amazon-2023': { box: 'bento/amazonlinux-2023', label: 'Amazon Linux 2023' },
};

const INSTANCE_TYPES = {
  '1-1024': { name: 'micro.small', vcpus: 1, memory: 1024 },
  '1-2048': { name: 'micro.medium', vcpus: 1, memory: 2048 },
  '2-2048': { name: 'small.medium', vcpus: 2, memory: 2048 },
  '2-4096': { name: 'small.large', vcpus: 2, memory: 4096 },
  '4-4096': { name: 'medium.large', vcpus: 4, memory: 4096 },
};

function generateVagrantfileContent(config) {
  const {
    boxName,
    hostname,
    vmName,
    ram,
    cpus,
    publicKeyContent,
    bridgeInterface,
  } = config;

  const bridgeLine = bridgeInterface
    ? `  config.vm.network "public_network", bridge: "${bridgeInterface}"`
    : '  config.vm.network "public_network"';

  return `Vagrant.configure("2") do |config|
  config.vm.box = "${boxName}"
  config.vm.hostname = "${hostname}"
${bridgeLine}
  config.ssh.insert_key = false
  config.ssh.username = "vagrant"

  config.vm.provider "virtualbox" do |vb|
    vb.name = "${vmName}"
    vb.memory = ${ram}
    vb.cpus = ${cpus}
  end

  config.vm.provision "shell", inline: <<-SHELL
    mkdir -p /home/vagrant/.ssh
    echo '${publicKeyContent.replace(/'/g, "'\\''")}' >> /home/vagrant/.ssh/authorized_keys
    chmod 700 /home/vagrant/.ssh
    chmod 600 /home/vagrant/.ssh/authorized_keys
    chown -R vagrant:vagrant /home/vagrant/.ssh
  SHELL
end
`;
}

module.exports = {
  generateVagrantfileContent,
  OS_MAP,
  INSTANCE_TYPES,
};
